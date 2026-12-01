from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from django.utils import timezone
from django.db import transaction

from .models import MatchRun, MatchCandidate
from .serializers import (
    MatchRunSerializer, MatchCandidateSerializer,
    MatchCandidateListSerializer, RunMatchingSerializer,
)
from .engine import MatchingEngine
from materials.models import Material, AuditLog
from accounts.permissions import IsAdminOrManager, IsAdminOrReviewer


class RunMatchingView(APIView):
    permission_classes = [IsAdminOrManager]

    def post(self, request):
        serializer = RunMatchingSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        source_org_id = data.get('source_organization_id')
        target_org_id = data.get('target_organization_id')

        source_qs = Material.objects.select_related('organization', 'category', 'unit_of_measurement').filter(is_active=True)
        target_qs = Material.objects.select_related('organization', 'category', 'unit_of_measurement').filter(is_active=True)

        if source_org_id:
            source_qs = source_qs.filter(organization_id=source_org_id)
        if target_org_id:
            target_qs = target_qs.filter(organization_id=target_org_id)

        if source_org_id and target_org_id and source_org_id == target_org_id:
            return Response({'error': 'Source and target organizations must be different.'}, status=400)

        source_materials = list(source_qs)
        target_materials = list(target_qs)

        if len(source_materials) < 1 or len(target_materials) < 1:
            return Response({'error': 'Not enough active materials available to compare.'}, status=400)

        from organizations.models import Organization
        source_org = Organization.objects.filter(pk=source_org_id).first() if source_org_id else None
        target_org = Organization.objects.filter(pk=target_org_id).first() if target_org_id else None

        name_part = f"{source_org.code if source_org else 'All CPSEs'} vs {target_org.code if target_org else 'All CPSEs'}"
        match_run = MatchRun.objects.create(
            name=f"Run #{MatchRun.objects.count() + 1} - {name_part}",
            status='running',
            source_organization=source_org,
            target_organization=target_org,
            initiated_by=request.user,
            configuration={
                'min_score': data.get('min_score', 0.40),
                'text_weight': data.get('text_weight', 0.35),
                'semantic_weight': data.get('semantic_weight', 0.35),
                'attribute_weight': data.get('attribute_weight', 0.30),
            }
        )

        try:
            engine = MatchingEngine(config=match_run.configuration)
            candidates_data = engine.run_matching(source_materials, target_materials)

            candidate_objs = [
                MatchCandidate(
                    match_run=match_run,
                    material_a_id=c['material_a_id'],
                    material_b_id=c['material_b_id'],
                    overall_score=c['overall_score'],
                    text_similarity=c['text_similarity'],
                    semantic_similarity=c['semantic_similarity'],
                    attribute_similarity=c['attribute_similarity'],
                    confidence_level=c['confidence_level'],
                    matching_attributes=c['matching_attributes'],
                    conflicting_attributes=c['conflicting_attributes'],
                    explanation=c['explanation'],
                )
                for c in candidates_data
            ]

            MatchCandidate.objects.bulk_create(candidate_objs)

            match_run.status = 'completed'
            match_run.total_comparisons = len(source_materials) * len(target_materials)
            match_run.matches_found = len(candidate_objs)
            match_run.completed_at = timezone.now()
            match_run.save()

            AuditLog.objects.create(
                user=request.user,
                action='create',
                entity_type='MatchRun',
                entity_id=match_run.id,
                description=f'Executed matching run #{match_run.id}: found {len(candidate_objs)} candidate pairs',
                new_values={'matches_found': len(candidate_objs)}
            )

            return Response(MatchRunSerializer(match_run).data, status=status.HTTP_201_CREATED)

        except Exception as e:
            match_run.status = 'failed'
            match_run.error_message = str(e)
            match_run.save()
            return Response({'error': f'Matching run failed: {str(e)}'}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class MatchRunListView(generics.ListAPIView):
    serializer_class = MatchRunSerializer
    permission_classes = [permissions.IsAuthenticated]
    ordering_fields = ['created_at']

    def get_queryset(self):
        return MatchRun.objects.select_related(
            'source_organization', 'target_organization', 'initiated_by'
        ).all()


class MatchRunDetailView(generics.RetrieveAPIView):
    serializer_class = MatchRunSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = MatchRun.objects.select_related(
        'source_organization', 'target_organization', 'initiated_by'
    )


class MatchCandidateListView(generics.ListAPIView):
    serializer_class = MatchCandidateListSerializer
    permission_classes = [permissions.IsAuthenticated]
    filterset_fields = ['match_run', 'confidence_level', 'status']
    search_fields = [
        'material_a__material_code', 'material_a__description',
        'material_b__material_code', 'material_b__description',
    ]
    ordering_fields = ['overall_score', 'created_at']

    def get_queryset(self):
        qs = MatchCandidate.objects.select_related(
            'material_a__organization', 'material_b__organization'
        )
        run_id = self.request.query_params.get('match_run')
        if run_id:
            qs = qs.filter(match_run_id=run_id)
        confidence = self.request.query_params.get('confidence_level')
        if confidence:
            qs = qs.filter(confidence_level=confidence)
        cand_status = self.request.query_params.get('status')
        if cand_status:
            qs = qs.filter(status=cand_status)
        return qs


class MatchCandidateDetailView(generics.RetrieveAPIView):
    serializer_class = MatchCandidateSerializer
    permission_classes = [permissions.IsAuthenticated]
    queryset = MatchCandidate.objects.select_related(
        'material_a__organization', 'material_a__category',
        'material_a__unit_of_measurement',
        'material_b__organization', 'material_b__category',
        'material_b__unit_of_measurement',
        'reviewed_by',
    )


class ReviewMatchCandidateView(APIView):
    permission_classes = [IsAdminOrReviewer]

    @transaction.atomic
    def post(self, request, pk):
        try:
            candidate = MatchCandidate.objects.select_for_update().get(pk=pk)
        except MatchCandidate.DoesNotExist:
            return Response({'error': 'Match candidate not found.'}, status=404)

        action = request.data.get('action')
        notes = request.data.get('notes', '')

        if action not in ('approved', 'rejected', 'needs_correction'):
            return Response({'error': 'Invalid action. Choose approved, rejected, or needs_correction.'}, status=400)

        old_status = candidate.status
        candidate.status = action
        candidate.reviewed_by = request.user
        candidate.reviewer_notes = notes
        candidate.reviewed_at = timezone.now()
        candidate.save()

        AuditLog.objects.create(
            user=request.user,
            action='approve' if action == 'approved' else 'reject',
            entity_type='MatchCandidate',
            entity_id=candidate.id,
            description=f'Match candidate #{candidate.id} marked as {action}',
            old_values={'status': old_status},
            new_values={'status': action, 'notes': notes},
        )

        return Response(MatchCandidateSerializer(candidate).data)

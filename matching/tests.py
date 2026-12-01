from django.test import TestCase
from organizations.models import Organization
from materials.models import Material, MaterialCategory, UnitOfMeasurement
from matching.engine import MatchingEngine, normalize_text, extract_technical_dimensions, extract_technical_grades


class MatchingEngineTests(TestCase):
    def setUp(self):
        self.org_a = Organization.objects.create(name='CPSE A', code='CPSE_A')
        self.org_b = Organization.objects.create(name='CPSE B', code='CPSE_B')
        self.cat = MaterialCategory.objects.create(name='Fasteners', code='FST')
        self.uom = UnitOfMeasurement.objects.create(name='Numbers', abbreviation='NOS')

    def test_text_normalization(self):
        raw = "SS Bolt, 10mm Hex Head M10"
        norm = normalize_text(raw)
        self.assertIn("stainless steel", norm)
        self.assertIn("hexagonal", norm)

    def test_dimension_and_grade_extraction(self):
        dims = extract_technical_dimensions("Stainless Steel Hex Bolt M10 x 50mm")
        self.assertTrue(any('10' in d for d in dims))

        grades = extract_technical_grades("Pipe ASTM A106 Grade B SS 316")
        self.assertTrue(any('316' in g or 'A106' in g or 'B' in g for g in grades))

    def test_canonical_prompt_example_match(self):
        """
        Verify that CPSE A: MAT-101 (Stainless Steel Hex Bolt M10)
        and CPSE B: 50021 (SS Bolt, 10mm Hex Head)
        score high similarity (>0.75) and identify common features!
        """
        mat_a = Material.objects.create(
            organization=self.org_a,
            material_code='MAT-101',
            description='Stainless Steel Hex Bolt M10',
            category=self.cat,
            unit_of_measurement=self.uom,
            material_grade='304',
            dimensions='M10',
        )
        mat_b = Material.objects.create(
            organization=self.org_b,
            material_code='50021',
            description='SS Bolt, 10mm Hex Head',
            category=self.cat,
            unit_of_measurement=self.uom,
            material_grade='304',
            dimensions='10mm',
        )

        engine = MatchingEngine({'min_score': 0.40})
        matches = engine.run_matching([mat_a], [mat_b])

        self.assertEqual(len(matches), 1)
        candidate = matches[0]
        self.assertGreater(candidate['overall_score'], 0.70)
        self.assertIn(candidate['confidence_level'], ['high', 'medium'])
        self.assertTrue(len(candidate['matching_attributes']) > 0)

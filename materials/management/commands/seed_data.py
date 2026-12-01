"""
Django management command to seed realistic CPSE material data,
categories, units of measurement, organizations, and role-based users.
"""
from django.core.management.base import BaseCommand
from django.contrib.auth import get_user_model
from organizations.models import Organization
from materials.models import MaterialCategory, UnitOfMeasurement, Material
from matching.models import MatchRun, MatchCandidate
from matching.engine import MatchingEngine
from harmonization.models import StandardizedMaterial, MaterialMapping, MappingReviewHistory

User = get_user_model()


class Command(BaseCommand):
    help = 'Seeds database with CPSE organizations, materials, users, and realistic matching data'

    def handle(self, *args, **options):
        self.stdout.write("Starting database seeding...")

        # 1. Create CPSE Organizations
        orgs_data = [
            {'name': 'Bharat Heavy Electricals Limited', 'code': 'BHEL', 'contact_email': 'procurement@bhel.in'},
            {'name': 'Oil and Natural Gas Corporation', 'code': 'ONGC', 'contact_email': 'materials@ongc.co.in'},
            {'name': 'NTPC Limited', 'code': 'NTPC', 'contact_email': 'inventory@ntpc.co.in'},
            {'name': 'Indian Oil Corporation Limited', 'code': 'IOCL', 'contact_email': 'stores@indianoil.in'},
            {'name': 'Steel Authority of India Limited', 'code': 'SAIL', 'contact_email': 'purchase@sail.in'},
            {'name': 'GAIL (India) Limited', 'code': 'GAIL', 'contact_email': 'procure@gail.co.in'},
        ]
        org_objs = {}
        for od in orgs_data:
            org, _ = Organization.objects.get_or_create(code=od['code'], defaults=od)
            org_objs[od['code']] = org
        self.stdout.write(f"✓ Seeded {len(org_objs)} CPSE Organizations.")

        # 2. Create Users
        users_data = [
            {
                'username': 'admin',
                'email': 'admin@cpse-harmonization.gov.in',
                'first_name': 'Chief',
                'last_name': 'Administrator',
                'role': 'admin',
                'is_staff': True,
                'is_superuser': True,
                'is_approved': True,
            },
            {
                'username': 'reviewer',
                'email': 'reviewer@cpse-harmonization.gov.in',
                'first_name': 'Senior',
                'last_name': 'Reviewer',
                'role': 'reviewer',
                'is_approved': True,
            },
            {
                'username': 'bhel_mgr',
                'email': 'manager@bhel.in',
                'first_name': 'Ramesh',
                'last_name': 'Kumar',
                'role': 'cpse_manager',
                'organization': org_objs['BHEL'],
                'designation': 'GM Procurement',
                'is_approved': True,
            },
            {
                'username': 'ongc_mgr',
                'email': 'manager@ongc.co.in',
                'first_name': 'Sunita',
                'last_name': 'Sharma',
                'role': 'cpse_manager',
                'organization': org_objs['ONGC'],
                'designation': 'Chief Materials Officer',
                'is_approved': True,
            },
            {
                'username': 'viewer',
                'email': 'auditor@gov.in',
                'first_name': 'Government',
                'last_name': 'Auditor',
                'role': 'viewer',
                'is_approved': True,
            },
        ]

        for ud in users_data:
            uname = ud.pop('username')
            role = ud.get('role', 'viewer')
            org = ud.pop('organization', None)
            u, created = User.objects.get_or_create(username=uname, defaults=ud)
            if created or not u.check_password('Admin@1234'):
                u.set_password('Admin@1234')
                u.role = role
                if org:
                    u.organization = org
                u.save()
        self.stdout.write("✓ Seeded role-based users (password: Admin@1234 for all demo accounts).")

        # 3. Create Categories
        cats_data = [
            {'code': 'FASTENERS', 'name': 'Fasteners & Hardware', 'description': 'Bolts, nuts, screws, washers, studs'},
            {'code': 'PIPES-TUBES', 'name': 'Pipes, Tubes & Conduits', 'description': 'Seamless and welded piping, tubes'},
            {'code': 'VALVES', 'name': 'Valves & Flow Controls', 'description': 'Gate, globe, check, ball, and butterfly valves'},
            {'code': 'FLANGES', 'name': 'Flanges & Pipe Fittings', 'description': 'Weld-neck, blind, slip-on flanges, elbows, tees'},
            {'code': 'ELECTRICAL', 'name': 'Electrical Cables & Switchgear', 'description': 'Power cables, control cables, breakers'},
            {'code': 'GASKETS', 'name': 'Gaskets & Sealing Materials', 'description': 'Spiral wound gaskets, CAF gaskets, O-rings'},
            {'code': 'PUMPS-MOTORS', 'name': 'Rotating Equipment', 'description': 'Centrifugal pumps, electric motors, impellers'},
        ]
        cat_objs = {}
        for cd in cats_data:
            cat, _ = MaterialCategory.objects.get_or_create(code=cd['code'], defaults=cd)
            cat_objs[cd['code']] = cat

        # 4. Units of Measurement
        uoms_data = [
            {'name': 'Numbers', 'abbreviation': 'NOS', 'category': 'count'},
            {'name': 'Pieces', 'abbreviation': 'PCS', 'category': 'count'},
            {'name': 'Sets', 'abbreviation': 'SET', 'category': 'count'},
            {'name': 'Meters', 'abbreviation': 'MTR', 'category': 'length'},
            {'name': 'Kilograms', 'abbreviation': 'KG', 'category': 'mass'},
            {'name': 'Metric Tonnes', 'abbreviation': 'MT', 'category': 'mass'},
            {'name': 'Litres', 'abbreviation': 'LTR', 'category': 'volume'},
        ]
        uom_objs = {}
        for ud in uoms_data:
            uom, _ = UnitOfMeasurement.objects.get_or_create(abbreviation=ud['abbreviation'], defaults=ud)
            uom_objs[ud['abbreviation']] = uom
        self.stdout.write("✓ Seeded categories and units.")

        # 5. Seed Materials (Real-world heterogeneous CPSE representations)
        materials_seed = [
            # Group 1: Stainless Steel Fastener M10 (User's canonical prompt example!)
            {
                'org': 'BHEL',
                'code': 'MAT-101',
                'desc': 'Stainless Steel Hex Bolt M10',
                'cat': 'FASTENERS',
                'uom': 'NOS',
                'grade': '304',
                'dim': 'M10 x 50mm',
                'mfr': 'Unbrako',
                'specs': {'standard': 'IS 1364', 'thread_pitch': '1.5mm', 'head_type': 'Hexagonal'}
            },
            {
                'org': 'ONGC',
                'code': '50021',
                'desc': 'SS Bolt, 10mm Hex Head',
                'cat': 'FASTENERS',
                'uom': 'PCS',
                'grade': 'SS304',
                'dim': '10mm dia x 50mm lg',
                'mfr': 'TVS Fasteners',
                'specs': {'standard': 'IS 1364', 'head': 'Hex', 'finish': 'Passivated'}
            },
            {
                'org': 'IOCL',
                'code': 'BOLT-09',
                'desc': 'Stainless Steel Fastener M10',
                'cat': 'FASTENERS',
                'uom': 'NOS',
                'grade': 'AISI 304',
                'dim': 'M10',
                'mfr': 'Sundaram Fasteners',
                'specs': {'specification': 'ASTM A193 B8'}
            },
            {
                'org': 'SAIL',
                'code': 'FST-M10-SS',
                'desc': 'Hex Head Bolt SS-304 M10 x 50 with Nut',
                'cat': 'FASTENERS',
                'uom': 'SET',
                'grade': 'SS 304',
                'dim': 'M10 x 50mm',
                'mfr': '',
                'specs': {'standard': 'DIN 933'}
            },

            # Group 2: Seamless Carbon Steel Pipe 2 inch NB Sch 40
            {
                'org': 'ONGC',
                'code': 'PIP-CS-2040',
                'desc': 'Carbon Steel Seamless Pipe 2" NB SCH 40 ASTM A106 Gr B',
                'cat': 'PIPES-TUBES',
                'uom': 'MTR',
                'grade': 'ASTM A106 Grade B',
                'dim': '2 Inch NB, 60.3mm OD, 3.91mm WT',
                'mfr': 'Jindal Saw',
                'specs': {'schedule': 'Sch 40', 'ends': 'Plain Bevelled', 'process': 'Seamless'}
            },
            {
                'org': 'IOCL',
                'code': '600142',
                'desc': 'Pipe, CS Smls, 50mm NB, Schedule 40, ASTM A106-B',
                'cat': 'PIPES-TUBES',
                'uom': 'MTR',
                'grade': 'A106-B',
                'dim': '50mm NB',
                'mfr': 'Maharashtra Seamless',
                'specs': {'standard': 'ASME B36.10M', 'test_cert': 'EN 10204 3.1'}
            },
            {
                'org': 'GAIL',
                'code': 'GL-P-CS-50',
                'desc': 'CS Line Pipe 2 Inch Nom Bore Sch. 40 Gr.B Seamless',
                'cat': 'PIPES-TUBES',
                'uom': 'MTR',
                'grade': 'Grade B',
                'dim': '2"',
                'mfr': 'Welspun',
                'specs': {'pressure_rating': 'ANSI 150'}
            },

            # Group 3: Gate Valve 4 inch Class 150 Flanged
            {
                'org': 'NTPC',
                'code': 'VLV-GT-100-150',
                'desc': 'Cast Steel Gate Valve 100mm NB Cl 150 Flanged Ends OS&Y',
                'cat': 'VALVES',
                'uom': 'NOS',
                'grade': 'ASTM A216 WCB',
                'dim': '100mm (4 Inch) NB',
                'mfr': 'L&T Valves',
                'specs': {'design_std': 'API 600', 'rating': 'Class 150', 'trim': '13% Cr'}
            },
            {
                'org': 'BHEL',
                'code': 'VALVE-0415-GT',
                'desc': 'Gate Valve CS 4" 150# Flanged End Body WCB',
                'cat': 'VALVES',
                'uom': 'NOS',
                'grade': 'WCB',
                'dim': '4 Inch',
                'mfr': 'Audco India',
                'specs': {'class': '150 LB', 'operation': 'Handwheel'}
            },
            {
                'org': 'IOCL',
                'code': '778019',
                'desc': 'Valve, Gate, 4 Inch ANSI 150 Raised Face Carbon Steel',
                'cat': 'VALVES',
                'uom': 'NOS',
                'grade': 'ASTM A216 Gr WCB',
                'dim': '4 Inch NB',
                'mfr': 'Kirloskar',
                'specs': {'face_to_face': 'ASME B16.10'}
            },

            # Group 4: Spiral Wound Gasket 3 inch 150#
            {
                'org': 'ONGC',
                'code': 'GSK-SW-30-150',
                'desc': 'Spiral Wound Metallic Gasket 3" 150# SS316 with Graphite Filler',
                'cat': 'GASKETS',
                'uom': 'NOS',
                'grade': 'SS 316 / Flexible Graphite',
                'dim': '3 Inch NB Class 150',
                'mfr': 'Klinger',
                'specs': {'standard': 'ASME B16.20', 'inner_ring': 'SS316', 'outer_ring': 'Carbon Steel'}
            },
            {
                'org': 'GAIL',
                'code': '80054',
                'desc': 'Gasket, SPW, 80mm NB, 150 LB, SS 316 / Grafoil',
                'cat': 'GASKETS',
                'uom': 'PCS',
                'grade': 'SS 316',
                'dim': '80mm NB',
                'mfr': 'Flexitallic',
                'specs': {'filler': 'Expanded Graphite'}
            },

            # Group 5: XLPE Insulated Power Cable 3.5C x 185 sqmm
            {
                'org': 'NTPC',
                'code': 'CBL-PWR-185',
                'desc': '1.1 kV Aluminium Conductor XLPE Insulated Armoured Cable 3.5C x 185 Sqmm',
                'cat': 'ELECTRICAL',
                'uom': 'MTR',
                'grade': 'IS 7098 Part 1',
                'dim': '3.5C x 185 sq.mm',
                'mfr': 'Polycab',
                'specs': {'voltage': '1100V', 'conductor': 'Aluminium Stranded Compacted', 'armour': 'Strip'}
            },
            {
                'org': 'BHEL',
                'code': 'ELC-CBL-185-3.5',
                'desc': 'LT XLPE Al Armoured Power Cable 3.5 Core 185 sqmm 1100V',
                'cat': 'ELECTRICAL',
                'uom': 'MTR',
                'grade': 'IS 7098 (I)',
                'dim': '3.5 x 185 mm2',
                'mfr': 'Havells India',
                'specs': {'standard': 'IS 7098 Part 1', 'voltage_grade': '1.1 KV'}
            },
            {
                'org': 'SAIL',
                'code': 'CAB-00185-35',
                'desc': 'Cable Power XLPE Insulated 3.5 Core 185 mm2 Al Wire Armoured 1.1kV',
                'cat': 'ELECTRICAL',
                'uom': 'MTR',
                'grade': 'IS 7098',
                'dim': '3.5C x 185 Sq mm',
                'mfr': 'Finolex',
                'specs': {'cores': '3.5', 'size': '185'}
            },

            # Group 6: Weld Neck Flange 6 inch Class 300
            {
                'org': 'IOCL',
                'code': 'FLG-WN-6-300',
                'desc': 'Weld Neck Flange 6" NB Class 300 Raised Face ASTM A105 Sch 40',
                'cat': 'FLANGES',
                'uom': 'NOS',
                'grade': 'ASTM A105',
                'dim': '6 Inch NB 300#',
                'mfr': 'Echjay Forgings',
                'specs': {'standard': 'ASME B16.5', 'face': 'Raised Face'}
            },
            {
                'org': 'ONGC',
                'code': '440182',
                'desc': 'Flange, WNRF, 150mm NB, 300 LBS, CS A-105',
                'cat': 'FLANGES',
                'uom': 'NOS',
                'grade': 'A105',
                'dim': '150mm',
                'mfr': 'Chandan Steel',
                'specs': {'schedule': 'STD / Sch 40'}
            },
        ]

        admin_user = User.objects.filter(role='admin').first()
        mat_count = 0
        for md in materials_seed:
            org = org_objs[md['org']]
            cat = cat_objs.get(md['cat'])
            uom = uom_objs.get(md['uom'])
            mat, created = Material.objects.get_or_create(
                organization=org,
                material_code=md['code'],
                defaults={
                    'description': md['desc'],
                    'category': cat,
                    'unit_of_measurement': uom,
                    'material_grade': md.get('grade', ''),
                    'dimensions': md.get('dim', ''),
                    'manufacturer': md.get('mfr', ''),
                    'specifications': md.get('specs', {}),
                    'created_by': admin_user,
                }
            )
            if created:
                mat_count += 1

        self.stdout.write(f"✓ Seeded {mat_count} heterogeneous CPSE materials.")

        # 6. Execute an initial Match Run and populate Match Candidates
        self.stdout.write("Running AI-powered matching engine across CPSE inventory...")
        all_materials = list(Material.objects.select_related('organization', 'category', 'unit_of_measurement').all())
        engine = MatchingEngine(config={'min_score': 0.40, 'text_weight': 0.35, 'semantic_weight': 0.35, 'attribute_weight': 0.30})
        candidates_data = engine.run_matching(all_materials, all_materials)

        match_run, _ = MatchRun.objects.get_or_create(
            name="Initial Cross-CPSE Master Audit Run",
            defaults={
                'status': 'completed',
                'total_comparisons': len(all_materials) * len(all_materials),
                'matches_found': len(candidates_data),
                'initiated_by': admin_user,
            }
        )

        created_cands = 0
        for c in candidates_data:
            cand, c_created = MatchCandidate.objects.get_or_create(
                match_run=match_run,
                material_a_id=c['material_a_id'],
                material_b_id=c['material_b_id'],
                defaults={
                    'overall_score': c['overall_score'],
                    'text_similarity': c['text_similarity'],
                    'semantic_similarity': c['semantic_similarity'],
                    'attribute_similarity': c['attribute_similarity'],
                    'confidence_level': c['confidence_level'],
                    'matching_attributes': c['matching_attributes'],
                    'conflicting_attributes': c['conflicting_attributes'],
                    'explanation': c['explanation'],
                    'status': 'pending',
                }
            )
            if c_created:
                created_cands += 1

        self.stdout.write(f"✓ Discovered and saved {created_cands} candidate matches in Run #{match_run.id}.")

        # 7. Create a representative Harmonized Standard and approved mappings
        std_bolt, _ = StandardizedMaterial.objects.get_or_create(
            standard_code='STD-FST-00001',
            defaults={
                'standard_description': 'Stainless Steel Hexagonal Head Bolt M10 (Grade 304 / IS 1364)',
                'category': cat_objs['FASTENERS'],
                'unit_of_measurement': uom_objs['NOS'],
                'material_grade': 'SS 304',
                'dimensions': 'M10 x 50mm',
                'specifications': {'standard': 'IS 1364', 'grade': 'SS304', 'type': 'Hex Bolt'},
                'created_by': admin_user,
            }
        )

        # Map CPSE A and CPSE B materials into this standard
        bhel_bolt = Material.objects.filter(material_code='MAT-101').first()
        ongc_bolt = Material.objects.filter(material_code='50021').first()

        for mat in [bhel_bolt, ongc_bolt]:
            if mat:
                mapping, m_created = MaterialMapping.objects.get_or_create(
                    standard_material=std_bolt,
                    material=mat,
                    defaults={
                        'status': 'approved',
                        'confidence_score': 0.94,
                        'mapping_type': 'ai_recommended',
                        'approved_by': admin_user,
                        'notes': 'Verified dimensional and grade compatibility.',
                        'created_by': admin_user,
                    }
                )
                if m_created:
                    MappingReviewHistory.objects.create(
                        mapping=mapping,
                        action='approved',
                        performed_by=admin_user,
                        comments='Initial verification and harmonization approval.',
                        snapshot={'standard_code': std_bolt.standard_code, 'status': 'approved'}
                    )

        self.stdout.write("✓ Successfully initialized Standardized Master catalog & sample approved mappings.")
        self.stdout.write(self.style.SUCCESS("All seed operations finished cleanly!"))

"""
Material Matching Engine
Hybrid architecture:
1. Normalization & abbreviation expansion
2. Technical attribute extraction (dimensions, metric bolt/screw sizes, material grades, standards)
3. Text similarity (token sort, partial ratio)
4. Semantic similarity (TF-IDF vector space + cosine similarity)
5. Attribute compatibility verification (units, grades, dimensions, category, manufacturer)
6. Confidence calibration & explainability generation
"""
import re
import string
from rapidfuzz import fuzz
from sklearn.feature_extraction.text import TfidfVectorizer
from sklearn.metrics.pairwise import cosine_similarity
import numpy as np

# Common technical abbreviations across engineering and CPSE procurement
ABBREVIATIONS = {
    'ss': 'stainless steel',
    'ms': 'mild steel',
    'gi': 'galvanized iron',
    'ci': 'cast iron',
    'cs': 'carbon steel',
    'di': 'ductile iron',
    'al': 'aluminium',
    'cu': 'copper',
    'brs': 'brass',
    'brz': 'bronze',
    'ti': 'titanium',
    'hdpe': 'high density polyethylene',
    'pvc': 'polyvinyl chloride',
    'upvc': 'unplasticized polyvinyl chloride',
    'cpvc': 'chlorinated polyvinyl chloride',
    'grp': 'glass reinforced plastic',
    'frp': 'fibre reinforced plastic',
    'pp': 'polypropylene',
    'pe': 'polyethylene',
    'ptfe': 'polytetrafluoroethylene teflon',
    'nbr': 'nitrile butadiene rubber',
    'epdm': 'ethylene propylene diene monomer',
    'dia': 'diameter',
    'thk': 'thickness',
    'lg': 'length',
    'wd': 'width',
    'ht': 'height',
    'id': 'inner diameter',
    'od': 'outer diameter',
    'nb': 'nominal bore',
    'dn': 'diameter nominal',
    'sch': 'schedule',
    'hp': 'horsepower',
    'kw': 'kilowatt',
    'mtr': 'meter',
    'mts': 'meters',
    'mtrs': 'meters',
    'mm': 'millimeter',
    'cm': 'centimeter',
    'm': 'meter',
    'kg': 'kilogram',
    'kgs': 'kilograms',
    'nos': 'numbers',
    'qty': 'quantity',
    'pcs': 'pieces',
    'ea': 'each',
    'nr': 'number',
    'sqm': 'square meter',
    'sqft': 'square foot',
    'rmt': 'running meter',
    'swg': 'standard wire gauge',
    'bsp': 'british standard pipe',
    'npt': 'national pipe thread',
    'hex': 'hexagonal',
    'sq': 'square',
    'rect': 'rectangular',
    'cyl': 'cylindrical',
    'flg': 'flange',
    'vlv': 'valve',
    'ftg': 'fitting',
    'gsk': 'gasket',
    'fastnr': 'fastener',
    'blt': 'bolt',
    'nt': 'nut',
    'wshr': 'washer',
    'assy': 'assembly',
    'mfg': 'manufacturing',
    'mfr': 'manufacturer',
    'std': 'standard',
    'spec': 'specification',
    'temp': 'temperature',
    'press': 'pressure',
    'pn': 'pressure nominal',
    'cl': 'class',
    'max': 'maximum',
    'min': 'minimum',
    'approx': 'approximately',
    'reqd': 'required',
    'w/': 'with',
    'w/o': 'without',
}

DIMENSION_PATTERNS = [
    # M-metric fasteners e.g., M10, M12x50, M10*50
    re.compile(r'\bM(\d+(?:\.\d+)?)(?:\s*[xX*]\s*(\d+(?:\.\d+)?))?\b', re.IGNORECASE),
    # Numbers with units e.g., 10mm, 25.4 mm, 2 inch, 1/2"
    re.compile(r'(\d+(?:\.\d+)?)\s*(?:mm|cm|m|inch|in|ft|\"|\')\b', re.IGNORECASE),
    # Fractional sizes e.g., 1/2", 3/4"
    re.compile(r'(\d+/\d+)\s*(?:\"|inch|in)?', re.IGNORECASE),
    # Dimensions like 100x50, 100 x 50 x 6
    re.compile(r'(\d+(?:\.\d+)?)\s*[xX*]\s*(\d+(?:\.\d+)?)', re.IGNORECASE),
]

GRADE_PATTERNS = [
    # Steel grades 304, 304L, 316, 316L, 410, 202
    re.compile(r'\b(304L?|316L?|321|310|410|420|430|202|201)\b', re.IGNORECASE),
    # IS standards e.g., IS 2062, IS 1239, IS 3589
    re.compile(r'\bIS\s*[:\-]?\s*(\d{3,5})\b', re.IGNORECASE),
    # ASTM standards e.g., ASTM A106, ASTM A312, ASTM A193, ASTM A194
    re.compile(r'\bASTM\s*[:\-]?\s*([A-Z]\d{2,4}[A-Z]?)\b', re.IGNORECASE),
    # DIN / EN / BS
    re.compile(r'\b(?:DIN|BS|EN)\s*[:\-]?\s*(\d{3,5})\b', re.IGNORECASE),
    # Carbon steel grades Gr. A, Gr. B, Grade B, 8.8, 10.9, 12.9
    re.compile(r'\b(?:Gr\.?|Grade)\s*([A-Z0-9]+)\b', re.IGNORECASE),
    re.compile(r'\b(4\.6|8\.8|10\.9|12\.9)\b'),
]


def normalize_text(text):
    """Normalize material description text and expand abbreviations."""
    if not text:
        return ''
    text = str(text).lower().strip()
    # Normalize hyphens, slashes, separators
    text = re.sub(r'[\t\r\n]+', ' ', text)
    text = re.sub(r'[,;:]+', ' ', text)
    # Expand metric bolt sizes e.g. M10 -> M10 10mm
    text = re.sub(r'\bm(\d+(?:\.\d+)?)\b', r'm\1 \1mm', text)
    # Tokenize and expand abbreviations
    tokens = text.split()
    expanded = []
    for token in tokens:
        clean = token.strip(string.punctuation)
        if clean in ABBREVIATIONS:
            expanded.append(ABBREVIATIONS[clean])
        else:
            expanded.append(token)
    norm = ' '.join(expanded)
    norm = re.sub(r'\s+', ' ', norm).strip()
    return norm


def canonicalize_dimension(dim_str):
    """Normalize metric and imperial dimension representations."""
    d = str(dim_str).lower().strip()
    d = re.sub(r'^m(\d+(?:\.\d+)?)', r'\1', d)
    d = re.sub(r'(\d+(?:\.\d+)?)\s*(?:mm|millimeter|millimeters?)\b', r'\1', d)
    d = re.sub(r'[\s\-_]+', '', d)
    return d


def extract_technical_dimensions(text):
    """Extract dimension features from text."""
    if not text:
        return []
    dims = []
    for pattern in DIMENSION_PATTERNS:
        for match in pattern.finditer(str(text)):
            groups = [g for g in match.groups() if g]
            if groups:
                dims.append('-'.join(groups).lower())
    # Return both original and canonicalized
    canon = [canonicalize_dimension(d) for d in dims]
    return sorted(list(set(dims + [c for c in canon if c])))


def extract_technical_grades(text):
    """Extract grade and standard features from text."""
    if not text:
        return []
    grades = []
    for pattern in GRADE_PATTERNS:
        for match in pattern.finditer(str(text)):
            groups = [g for g in match.groups() if g]
            if groups:
                grades.append('-'.join(groups).upper())
    return sorted(list(set(grades)))


def compute_attribute_similarity(mat_a, mat_b):
    """
    Compare structured and extracted technical attributes between two materials.
    Returns: (score [0-1], matching_attributes list, conflicting_attributes list)
    """
    matching = []
    conflicting = []
    weights = []
    scores = []

    # 1. Category check
    cat_a = (mat_a.get('category') or '').strip().lower()
    cat_b = (mat_b.get('category') or '').strip().lower()
    if cat_a and cat_b:
        weights.append(1.5)
        if cat_a == cat_b:
            scores.append(1.0)
            matching.append({'field': 'Category', 'val_a': mat_a.get('category'), 'val_b': mat_b.get('category')})
        else:
            cat_sim = fuzz.token_sort_ratio(cat_a, cat_b) / 100.0
            scores.append(cat_sim)
            if cat_sim >= 0.7:
                matching.append({'field': 'Category (Related)', 'val_a': mat_a.get('category'), 'val_b': mat_b.get('category')})
            else:
                conflicting.append({'field': 'Category Mismatch', 'val_a': mat_a.get('category'), 'val_b': mat_b.get('category')})

    # 2. Unit of Measurement (UOM)
    uom_a = (mat_a.get('uom') or '').strip().lower()
    uom_b = (mat_b.get('uom') or '').strip().lower()
    if uom_a and uom_b:
        weights.append(1.0)
        # Unit normalization check
        uom_norm_a = ABBREVIATIONS.get(uom_a, uom_a)
        uom_norm_b = ABBREVIATIONS.get(uom_b, uom_b)
        if uom_norm_a == uom_norm_b:
            scores.append(1.0)
            matching.append({'field': 'Unit of Measurement', 'val_a': mat_a.get('uom'), 'val_b': mat_b.get('uom')})
        else:
            scores.append(0.0)
            conflicting.append({'field': 'Unit Mismatch', 'val_a': mat_a.get('uom'), 'val_b': mat_b.get('uom')})

    # 3. Material Grade (explicit attribute + extracted)
    grade_a = (mat_a.get('grade') or '').strip().upper()
    grade_b = (mat_b.get('grade') or '').strip().upper()
    extracted_g_a = extract_technical_grades(mat_a.get('description', ''))
    extracted_g_b = extract_technical_grades(mat_b.get('description', ''))
    all_grades_a = set([g for g in [grade_a] if g] + extracted_g_a)
    all_grades_b = set([g for g in [grade_b] if g] + extracted_g_b)

    if all_grades_a and all_grades_b:
        weights.append(2.0)
        overlap = all_grades_a & all_grades_b
        if overlap:
            scores.append(1.0)
            matching.append({'field': 'Material Grade / Standard', 'val_a': list(all_grades_a), 'val_b': list(all_grades_b)})
        else:
            scores.append(0.0)
            conflicting.append({'field': 'Material Grade Conflict', 'val_a': list(all_grades_a), 'val_b': list(all_grades_b)})

    # 4. Dimensions (explicit attribute + extracted)
    dim_a = (mat_a.get('dimensions') or '').strip().lower()
    dim_b = (mat_b.get('dimensions') or '').strip().lower()
    extracted_d_a = extract_technical_dimensions(mat_a.get('description', ''))
    extracted_d_b = extract_technical_dimensions(mat_b.get('description', ''))
    raw_dims_a = [d for d in [dim_a] if d] + extracted_d_a
    raw_dims_b = [d for d in [dim_b] if d] + extracted_d_b
    all_dims_a = set(raw_dims_a + [canonicalize_dimension(d) for d in raw_dims_a])
    all_dims_b = set(raw_dims_b + [canonicalize_dimension(d) for d in raw_dims_b])

    if all_dims_a and all_dims_b:
        weights.append(2.5)  # Dimensions are crucial for physical materials
        overlap = all_dims_a & all_dims_b
        if overlap:
            scores.append(1.0)
            matching.append({'field': 'Dimensions', 'val_a': list(all_dims_a), 'val_b': list(all_dims_b)})
        else:
            # Check if partial fuzzy match
            best_ratio = max(
                (fuzz.ratio(da, db) for da in all_dims_a for db in all_dims_b),
                default=0
            ) / 100.0
            scores.append(best_ratio)
            if best_ratio >= 0.8:
                matching.append({'field': 'Dimensions (Approximate)', 'val_a': list(all_dims_a), 'val_b': list(all_dims_b)})
            else:
                conflicting.append({'field': 'Dimension Discrepancy', 'val_a': list(all_dims_a), 'val_b': list(all_dims_b)})

    # 5. Manufacturer / Brand
    mfr_a = (mat_a.get('manufacturer') or mat_a.get('brand') or '').strip().lower()
    mfr_b = (mat_b.get('manufacturer') or mat_b.get('brand') or '').strip().lower()
    if mfr_a and mfr_b:
        weights.append(1.0)
        mfr_ratio = fuzz.token_sort_ratio(mfr_a, mfr_b) / 100.0
        scores.append(mfr_ratio)
        if mfr_ratio >= 0.75:
            matching.append({'field': 'Manufacturer/Brand', 'val_a': mat_a.get('manufacturer') or mat_a.get('brand'), 'val_b': mat_b.get('manufacturer') or mat_b.get('brand')})
        else:
            conflicting.append({'field': 'Manufacturer Difference', 'val_a': mat_a.get('manufacturer') or mat_a.get('brand'), 'val_b': mat_b.get('manufacturer') or mat_b.get('brand')})

    # 6. Structured specifications comparison (JSONField)
    specs_a = mat_a.get('specifications') or {}
    specs_b = mat_b.get('specifications') or {}
    common_spec_keys = set(specs_a.keys()) & set(specs_b.keys())
    if common_spec_keys:
        for k in common_spec_keys:
            val_a = str(specs_a[k]).strip().lower()
            val_b = str(specs_b[k]).strip().lower()
            weights.append(0.8)
            if val_a == val_b:
                scores.append(1.0)
                matching.append({'field': f"Spec: {k}", 'val_a': specs_a[k], 'val_b': specs_b[k]})
            else:
                sim = fuzz.ratio(val_a, val_b) / 100.0
                scores.append(sim)
                if sim >= 0.8:
                    matching.append({'field': f"Spec: {k} (Close)", 'val_a': specs_a[k], 'val_b': specs_b[k]})
                else:
                    conflicting.append({'field': f"Spec Mismatch: {k}", 'val_a': specs_a[k], 'val_b': specs_b[k]})

    if weights:
        final_score = float(np.average(scores, weights=weights))
    else:
        final_score = 0.5  # Neutral default when no structured attributes available

    return final_score, matching, conflicting


def calibrate_confidence(overall_score, conflicting_attrs):
    """
    Assign high, medium, low, or rejected.
    If major dimensions or material grades conflict, confidence is downgraded.
    """
    has_critical_conflict = any(
        'mismatch' in c['field'].lower() or 'conflict' in c['field'].lower() or 'discrepancy' in c['field'].lower()
        for c in conflicting_attrs
    )

    if overall_score >= 0.82 and not has_critical_conflict:
        return 'high'
    elif overall_score >= 0.65:
        return 'medium'
    elif overall_score >= 0.45:
        return 'low'
    else:
        return 'rejected'


def build_explanation_text(text_sim, semantic_sim, attr_sim, overall, matching_attrs, conflicting_attrs):
    """Generate human-readable engineering rationale."""
    rationale = []
    rationale.append(f"Overall Match Score: {overall:.1%}")
    rationale.append(f"Textual similarity: {text_sim:.1%}, Semantic embedding: {semantic_sim:.1%}, Technical attributes: {attr_sim:.1%}.")

    if matching_attrs:
        match_summary = [f"{m['field']}" for m in matching_attrs]
        rationale.append(f"Compatible features: {', '.join(match_summary)}.")

    if conflicting_attrs:
        conflicts = [f"{c['field']} ('{c.get('val_a')}' vs '{c.get('val_b')}')" for c in conflicting_attrs]
        rationale.append(f"Potential conflicts noted: {'; '.join(conflicts)}.")
    else:
        rationale.append("No technical specification conflicts detected.")

    return ' '.join(rationale)


class MatchingEngine:
    def __init__(self, config=None):
        self.config = config or {}
        self.text_weight = float(self.config.get('text_weight', 0.35))
        self.semantic_weight = float(self.config.get('semantic_weight', 0.35))
        self.attribute_weight = float(self.config.get('attribute_weight', 0.30))
        self.min_score = float(self.config.get('min_score', 0.40))

    def _to_dict(self, mat):
        return {
            'id': mat.id,
            'code': mat.material_code,
            'description': mat.description,
            'organization_id': mat.organization_id,
            'organization_name': mat.organization.name if mat.organization else '',
            'category': mat.category.name if mat.category else '',
            'uom': mat.unit_of_measurement.abbreviation if mat.unit_of_measurement else '',
            'grade': mat.material_grade,
            'dimensions': mat.dimensions,
            'manufacturer': mat.manufacturer,
            'brand': mat.brand,
            'specifications': mat.specifications or {},
        }

    def run_matching(self, source_materials, target_materials):
        if not source_materials or not target_materials:
            return []

        src_data = [self._to_dict(m) for m in source_materials]
        tgt_data = [self._to_dict(m) for m in target_materials]

        # Normalized descriptions
        src_normalized = [normalize_text(m['description']) for m in src_data]
        tgt_normalized = [normalize_text(m['description']) for m in tgt_data]

        # TF-IDF Semantic Cosine Similarity
        all_corpus = src_normalized + tgt_normalized
        tfidf = TfidfVectorizer(
            ngram_range=(1, 3),
            analyzer='word',
            token_pattern=r'(?u)\b\w+\b',
            sublinear_tf=True,
        )
        try:
            matrix = tfidf.fit_transform(all_corpus)
            src_vecs = matrix[:len(src_data)]
            tgt_vecs = matrix[len(src_data):]
            semantic_sim_matrix = cosine_similarity(src_vecs, tgt_vecs)
        except Exception:
            semantic_sim_matrix = np.zeros((len(src_data), len(tgt_data)))

        candidates = []
        for i, src in enumerate(src_data):
            for j, tgt in enumerate(tgt_data):
                # Never compare materials from same organization or identical material
                if src['organization_id'] == tgt['organization_id'] or src['id'] == tgt['id']:
                    continue

                # 1. Text Similarity (Fuzzy token sort ratio & token set ratio)
                text_a = src_normalized[i]
                text_b = tgt_normalized[j]
                fuzz_sort = fuzz.token_sort_ratio(text_a, text_b) / 100.0
                fuzz_set = fuzz.token_set_ratio(text_a, text_b) / 100.0
                text_sim = (fuzz_sort * 0.6) + (fuzz_set * 0.4)

                # 2. Semantic Embedding (TF-IDF Cosine Similarity)
                semantic_sim = float(semantic_sim_matrix[i, j])

                # 3. Attribute & Specification Compatibility
                attr_sim, matching_attrs, conflicting_attrs = compute_attribute_similarity(src, tgt)

                # 4. Hybrid Weighted Score
                overall = (
                    (self.text_weight * text_sim) +
                    (self.semantic_weight * semantic_sim) +
                    (self.attribute_weight * attr_sim)
                )

                if overall >= self.min_score:
                    confidence = calibrate_confidence(overall, conflicting_attrs)
                    explanation = build_explanation_text(
                        text_sim, semantic_sim, attr_sim, overall,
                        matching_attrs, conflicting_attrs
                    )

                    candidates.append({
                        'material_a_id': src['id'],
                        'material_b_id': tgt['id'],
                        'overall_score': round(float(overall), 4),
                        'text_similarity': round(float(text_sim), 4),
                        'semantic_similarity': round(float(semantic_sim), 4),
                        'attribute_similarity': round(float(attr_sim), 4),
                        'confidence_level': confidence,
                        'matching_attributes': matching_attrs,
                        'conflicting_attributes': conflicting_attrs,
                        'explanation': explanation,
                    })

        # Deduplicate bidirectional pairs (A, B) vs (B, A) within the same run: keep the single candidate
        seen_pairs = set()
        deduped_candidates = []
        for c in candidates:
            pair = tuple(sorted([c['material_a_id'], c['material_b_id']]))
            if pair not in seen_pairs:
                seen_pairs.add(pair)
                deduped_candidates.append(c)

        deduped_candidates.sort(key=lambda x: x['overall_score'], reverse=True)
        return deduped_candidates

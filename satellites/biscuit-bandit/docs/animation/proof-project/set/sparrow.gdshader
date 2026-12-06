// sparrow.gdshader: tiny code-built birds in ONE MultiMesh (one draw for the
// whole flock). The wing flap and the tail flick happen here, from per-bird
// numbers in INSTANCE_CUSTOM, so the mesh needs no bones or blend shapes:
//   INSTANCE_CUSTOM.x  wing angle in radians (up is positive) while spread
//   INSTANCE_CUSTOM.y  spread 0 (folded along the flanks) .. 1 (open)
//   INSTANCE_CUSTOM.z  tail pitch in radians (a flick is a quick +0.6)
// Mesh conventions (set/sparrows.gd builds it): faces -Z, feet at the origin.
// UV.x tags the part: 0 body, -1 / +1 left / right wing, 2 tail. For a wing,
// UV.y is the distance from the shoulder hinge in metres. COLOR is sRGB albedo.
shader_type spatial;
render_mode cull_disabled, diffuse_lambert_wrap;

const float HINGE_X = 0.017;
const float HINGE_Y = 0.056;
const vec3 TAIL_PIVOT = vec3(0.0, 0.042, 0.035);

void vertex() {
	float part = UV.x;
	if (abs(part) > 0.5 && abs(part) < 1.5) {
		float sx = sign(part);
		float o = UV.y;
		float theta = INSTANCE_CUSTOM.x;
		float s = clamp(INSTANCE_CUSTOM.y, 0.0, 1.0);
		vec3 open_p = vec3(sx * (HINGE_X + o * cos(theta)), HINGE_Y + o * sin(theta), VERTEX.z);
		// Folded: the wing lies along the flank, tip pointing back and down.
		vec3 fold_p = vec3(sx * (HINGE_X + 0.012 + o * 0.08), HINGE_Y - 0.004 - o * 0.22, VERTEX.z + o * 0.62);
		VERTEX = mix(fold_p, open_p, s);
		vec3 n_open = vec3(-sx * sin(theta), cos(theta), 0.0);
		vec3 n_fold = vec3(sx, 0.2, 0.0);
		NORMAL = normalize(mix(n_fold, n_open, s));
	} else if (part > 1.5) {
		float a = INSTANCE_CUSTOM.z;
		vec3 p = VERTEX - TAIL_PIVOT;
		float c = cos(a);
		float sn = sin(a);
		p = vec3(p.x, p.y * c + p.z * sn, -p.y * sn + p.z * c);
		VERTEX = p + TAIL_PIVOT;
	}
}

void fragment() {
	ALBEDO = pow(COLOR.rgb, vec3(2.2));
	ROUGHNESS = 0.85;
	SPECULAR = 0.2;
}

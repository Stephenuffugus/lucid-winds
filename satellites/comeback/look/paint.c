// gcc -O3 -march=native -fopenmp paint.c -lm -o paint ; ./paint strokes.f32 list.f32 out.raw x0 v0 pxPerMetre w h lampx lampy lampElev base.f32
// Lays a list of strokes (in metres) into one window of the canvas, wet over wet: height by "over", two pigments dragged along each stroke,
// then works out the normal, the low lamp's own shadow from ridge to ridge, and the dirt in the grooves. Out: w*h*(rgb8 colour, rgb8 normal, u8 height, u8 when it is first covered).
#include <stdio.h>
#include <stdlib.h>
#include <math.h>
#include <string.h>
#include <omp.h>
#define NA 32
#define AH 128
#define AW 512
#define F 16
static float *A; static inline float clampf(float a, float b, float c) { return a < b ? b : a > c ? c : a; }
static inline void tex(int i, float s, float t, float *o) { float x = clampf(s * (AW - 1), 0, AW - 1.001f), y = clampf((t + 1.06f) / 2.12f * (AH - 1), 0, AH - 1.001f); int a = x, b = y; float u = x - a, v = y - b; float *p = A + ((size_t)i * AH * AW + b * AW + a) * 3;
  for (int c = 0; c < 3; c++) o[c] = (p[c] * (1 - u) + p[c + 3] * u) * (1 - v) + (p[c + AW * 3] * (1 - u) + p[c + AW * 3 + 3] * u) * v; }
static float *load(const char *f, size_t *n) { FILE *q = fopen(f, "rb"); fseek(q, 0, SEEK_END); *n = ftell(q) / 4; rewind(q); float *d = malloc(*n * 4); if (fread(d, 4, *n, q) != *n) exit(2); fclose(q); return d; }
int main(int c, char **v) { size_t na, ns, nb; A = load(v[1], &na); float *S = load(v[2], &ns); float x0 = atof(v[4]), v0 = atof(v[5]), k = atof(v[6]); int w = atoi(v[7]), h = atoi(v[8]); float lx = atof(v[9]), ly = atof(v[10]), el = atof(v[11]); float *B = load(v[12], &nb); int bw = 1024, bh = nb / 3 / bw; ns /= F;
  unsigned char *D = malloc((size_t)w * h); memset(D, 255, (size_t)w * h); float *H = calloc((size_t)w * h, 4), *C = malloc((size_t)w * h * 12);
  // the bare canvas: base colour (whole world, coarse) and the weave
  #pragma omp parallel for
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { float X = x0 + (x + .5f) / k, V = v0 + (h - y - .5f) / k; float bx = clampf((X + 48) / 96 * bw, 0, bw - 1), by = clampf((V + 12) / 96 * bh, 0, bh - 1); float *p = B + ((int)by * bw + (int)bx) * 3; float we = .5f + .25f * (sinf(X * 78.f) * ((int)floorf(V * 24.8f) & 1 ? 1 : -1) + sinf(V * 78.f) * ((int)floorf(X * 24.8f) & 1 ? 1 : -1));
    H[y * (size_t)w + x] = we * .010f; for (int q = 0; q < 3; q++) C[(y * (size_t)w + x) * 3 + q] = p[q] * (.86f + .22f * we); }
  #pragma omp parallel
  { int T = omp_get_thread_num(), NT = omp_get_num_threads(), ya = (long)h * T / NT, yb = (long)h * (T + 1) / NT; // each thread owns a band, so the order of strokes is kept
    for (size_t n = 0; n < ns; n++) { float *s = S + n * F, L = s[4], W = s[5] * .5f, R = L * .56f + W * 1.2f; float px = (s[0] - x0) * k, py = h - (s[1] - v0) * k, pr = R * k; if (px + pr < 0 || px - pr > w || py + pr < ya || py - pr >= yb) continue;
      float ca = cosf(s[2]), sa = sinf(s[2]), kv = s[3]; int y1 = fmaxf(ya, floorf(py - pr)), y2 = fminf(yb - 1, ceilf(py + pr)), X1 = fmaxf(0, floorf(px - pr)), X2 = fminf(w - 1, ceilf(px + pr)); int a = (int)s[6] & 31;
      for (int y = y1; y <= y2; y++) for (int x = X1; x <= X2; x++) { float dx = (x + .5f - px) / k, dy = -(y + .5f - py) / k, lx_ = dx * ca + dy * sa, ly_ = -dx * sa + dy * ca, ss, tt;
        if (fabsf(kv) < 1e-3f) { ss = lx_; tt = ly_; } else { float r = 1 / kv, q = r - ly_; tt = r - copysignf(sqrtf(lx_ * lx_ + q * q), r); ss = r * atan2f(copysignf(1, r) * lx_, copysignf(1, r) * q); }
        ss = ss / L + .5f; tt /= W; if (ss < 0 || ss > 1 || tt < -1.05f || tt > 1.05f) continue; float o[3]; tex(a, ss, tt, o); float m = o[1] * s[14]; if (m < .004f) continue; size_t i = y * (size_t)w + x; if (m > .30f && s[15] * 254 < D[i]) D[i] = s[15] * 254;
        H[i] = H[i] * (1 - m) + m * (H[i] * .62f + s[13] * o[0]); float *C_ = C + i * 3; float mx = clampf(o[2] * 1.5f - .30f, 0, 1), wet = .10f * ss; for (int q = 0; q < 3; q++) { float col = s[7 + q] * mx + s[10 + q] * (1 - mx); col = col * (1 - wet) + C_[q] * wet; C_[q] = C_[q] * (1 - m) + col * m; } } } }
  // groove dirt: height against its own blur (box, three times)
  float *G = malloc((size_t)w * h * 4), *Q = malloc((size_t)w * h * 4); memcpy(G, H, (size_t)w * h * 4); int r = fmaxf(1, .055f * k);
  for (int pass = 0; pass < 2; pass++) {
    #pragma omp parallel for
    for (int y = 0; y < h; y++) { float a = 0; float *g = G + y * (size_t)w, *q = Q + y * (size_t)w; for (int x = -r; x <= r; x++) a += g[x < 0 ? 0 : x >= w ? w - 1 : x]; for (int x = 0; x < w; x++) { q[x] = a / (2 * r + 1); int p = x + r + 1, m = x - r; a += g[p >= w ? w - 1 : p] - g[m < 0 ? 0 : m]; } }
    #pragma omp parallel for
    for (int x = 0; x < w; x++) { float a = 0; for (int y = -r; y <= r; y++) a += Q[(size_t)(y < 0 ? 0 : y >= h ? h - 1 : y) * w + x]; for (int y = 0; y < h; y++) { G[y * (size_t)w + x] = a / (2 * r + 1); int p = y + r + 1, m = y - r; a += Q[(size_t)(p >= h ? h - 1 : p) * w + x] - Q[(size_t)(m < 0 ? 0 : m) * w + x]; } } }
  // the lamp's shadow, ridge over ridge: walk away from the lamp and keep the highest line of sight. (lx, ly) points from lamp to paint, ly up the canvas.
  float *Z = Q; float step = 1 / k * sqrtf(1 + (ly / lx) * (ly / lx)), drop = step * tanf(el), sl = ly / lx; // lamp on the left: lx > 0
  for (int y = 0; y < h; y++) Z[y * (size_t)w] = H[y * (size_t)w];
  for (int x = 1; x < w; x++) {
    #pragma omp parallel for
    for (int y = 0; y < h; y++) { float yy = clampf(y + sl, 0, h - 1.001f); int b = yy; float u = yy - b; float up = Z[b * (size_t)w + x - 1] * (1 - u) + Z[(b + 1) * (size_t)w + x - 1] * u - drop; float hh = H[y * (size_t)w + x]; Z[y * (size_t)w + x] = up > hh ? up : hh; } }
  unsigned char *O = malloc((size_t)w * h * 8);
  #pragma omp parallel for
  for (int y = 0; y < h; y++) for (int x = 0; x < w; x++) { size_t i = y * (size_t)w + x; int xl = x ? x - 1 : x, xr = x < w - 1 ? x + 1 : x, yu = y ? y - 1 : y, yd = y < h - 1 ? y + 1 : y; float gx = (H[y * (size_t)w + xr] - H[y * (size_t)w + xl]) * k / (xr - xl + 1e-6f), gy = (H[yu * (size_t)w + x] - H[yd * (size_t)w + x]) * k / (yd - yu + 1e-6f); float n = 1 / sqrtf(gx * gx + gy * gy + 1);
    float sh = clampf((Z[i] - H[i]) / .016f, 0, 1), ao = clampf(1 + (H[i] - G[i]) * 13.f, .55f, 1.14f); static const float cool[3] = { .50f, .57f, .76f }; for (int q = 0; q < 3; q++) O[i * 8 + q] = 255 * clampf(C[i * 3 + q] * ao * (1 - sh + sh * cool[q]), 0, 1);
    O[i * 8 + 3] = 255 * (.5f - .5f * gx * n); O[i * 8 + 4] = 255 * (.5f - .5f * gy * n); O[i * 8 + 5] = 255 * (.5f + .5f * n); O[i * 8 + 6] = 255 * clampf(H[i] * 3, 0, 1); O[i * 8 + 7] = D[i]; }
  FILE *f = fopen(v[3], "wb"); fwrite(O, 8, (size_t)w * h, f); fclose(f); printf("%zu strokes, %d x %d\n", ns, w, h); return 0; }

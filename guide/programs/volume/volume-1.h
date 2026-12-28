#ifndef VEYRA_MODULE_H
#define VEYRA_MODULE_H
#include <stdint.h>
#include <stddef.h>
#ifdef __cplusplus
extern "C" {
#endif
typedef struct vy_state vy_state;
vy_state *vy_new(void);
void vy_free(vy_state *);
void vy_reset(vy_state *);
void *vy_buffer(vy_state *, const char *name, size_t *bytes);
void *vy_global(vy_state *, const char *name);
int vy_error_line(const vy_state *);
int vy_error_column(const vy_state *);
const char *vy_manifest(void);
/* Return 0 on success, 1 bounds, 2 arithmetic, 3 fuel, 4 bad arguments, 5 assertion,
   6 collection, 7 invalid random range, 8 big integer, 9 recursive call limit. */
int vy_call_Reef_inside(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Reef_index(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Reef_chunkId(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Reef_get(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, float *out);
int vy_call_Reef_material(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Reef_markAll(vy_state *ctx);
int vy_call_Reef_detail(vy_state *ctx, int32_t v0, int32_t *out);
int vy_call_Reef_set(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, float v3, int32_t v4, int32_t *out);
int vy_call_Reef_clear(vy_state *ctx);
int vy_call_Reef_sample(vy_state *ctx, float v0, float v1, float v2, float *out);
int vy_call_Reef_ray(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, float v6, int32_t *out);
int vy_call_Reef_ball(vy_state *ctx, float v0, float v1, float v2, float v3, int32_t v4, int32_t *out);
int vy_call_Reef_carve(vy_state *ctx, float v0, float v1, float v2, float v3, int32_t *out);
int vy_call_Reef_paint(vy_state *ctx, float v0, float v1, float v2, float v3, int32_t v4, int32_t *out);
int vy_call_Reef_stroke(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, float v6, int32_t v7, int32_t *out);
int vy_call_Reef_tunnel(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, float v6, int32_t *out);
int vy_call_Reef_mesh(vy_state *ctx, int32_t v0, int32_t v1, int32_t *out);
int vy_call_main(vy_state *ctx, int32_t *out);
#ifdef __cplusplus
}
#endif
#endif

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
int vy_call_Pit_inside(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Pit_index(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Pit_get(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Pit_chunkId(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Pit_set(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t *out);
int vy_call_Pit_markAll(vy_state *ctx);
int vy_call_Pit_rebuild(vy_state *ctx);
int vy_call_Pit_replace(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t v4, int32_t v5, int32_t v6, int32_t v7, int32_t *out);
int vy_call_Pit_fill(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t v4, int32_t v5, int32_t v6, int32_t *out);
int vy_call_Pit_ball(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t v4, int32_t *out);
int vy_call_Pit_line(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t v3, int32_t v4, int32_t v5, int32_t v6, int32_t *out);
int vy_call_Pit_count(vy_state *ctx, int32_t v0, int32_t *out);
int vy_call_Pit_top(vy_state *ctx, int32_t v0, int32_t v1, int32_t *out);
int vy_call_Pit_neighbors(vy_state *ctx, int32_t v0, int32_t v1, int32_t v2, int32_t *out);
int vy_call_Pit_overlaps(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, int32_t *out);
int vy_call_Pit_noise(vy_state *ctx, float v0, float v1, int32_t v2, float *out);
int vy_call_Pit_pick(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, float v6, int32_t *out);
int vy_call_Pit_mesh(vy_state *ctx, int32_t v0, int32_t *out);
int vy_call_remove(vy_state *ctx);
int vy_call_place(vy_state *ctx, float v0, float v1, float v2, float v3, float v4, float v5, int32_t *out);
int vy_call_main(vy_state *ctx, int32_t *out);
#ifdef __cplusplus
}
#endif
#endif

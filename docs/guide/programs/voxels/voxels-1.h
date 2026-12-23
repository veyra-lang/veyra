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
/* Return 0 on success, 1 bounds, 2 arithmetic, 3 fuel, 4 bad arguments, 5 assertion, 6 collection. */
int vy_call_Land_inside(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t *out);
int vy_call_Land_index(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t *out);
int vy_call_Land_get(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t *out);
int vy_call_Land_chunkId(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t *out);
int vy_call_Land_set(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t l3, int32_t *out);
int vy_call_Land_markAll(vy_state *s);
int vy_call_Land_rebuild(vy_state *s);
int vy_call_Land_replace(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t l3, int32_t l4, int32_t l5, int32_t l6, int32_t l7, int32_t *out);
int vy_call_Land_fill(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t l3, int32_t l4, int32_t l5, int32_t l6, int32_t *out);
int vy_call_Land_ball(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t l3, int32_t l4, int32_t *out);
int vy_call_Land_line(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t l3, int32_t l4, int32_t l5, int32_t l6, int32_t *out);
int vy_call_Land_count(vy_state *s, int32_t l0, int32_t *out);
int vy_call_Land_top(vy_state *s, int32_t l0, int32_t l1, int32_t *out);
int vy_call_Land_neighbors(vy_state *s, int32_t l0, int32_t l1, int32_t l2, int32_t *out);
int vy_call_Land_overlaps(vy_state *s, float l0, float l1, float l2, float l3, float l4, float l5, int32_t *out);
int vy_call_Land_noise(vy_state *s, float l0, float l1, int32_t l2, float *out);
int vy_call_Land_pick(vy_state *s, float l0, float l1, float l2, float l3, float l4, float l5, float l6, int32_t *out);
int vy_call_Land_mesh(vy_state *s, int32_t l0, int32_t *out);
int vy_call_main(vy_state *s, int32_t *out);
#ifdef __cplusplus
}
#endif
#endif

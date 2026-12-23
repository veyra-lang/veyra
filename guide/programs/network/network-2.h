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
int vy_call_Input_pack(vy_state *s, int32_t l0, int32_t l1, int32_t *out);
int vy_call_Input_unpack(vy_state *s, int32_t l0, int32_t *out);
int vy_call_State_pack(vy_state *s, int32_t l0, int32_t l1, int32_t *out);
int vy_call_State_unpack(vy_state *s, int32_t l0, int32_t *out);
int vy_call_step(vy_state *s, int32_t l0);
int vy_call_anchor(vy_state *s, int32_t l0);
#ifdef __cplusplus
}
#endif
#endif

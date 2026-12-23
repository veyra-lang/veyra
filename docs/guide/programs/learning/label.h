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
int vy_call_Label_seed(vy_state *s, int32_t l0);
int vy_call_Label_predict(vy_state *s);
int vy_call_Label_loss(vy_state *s, float *out);
int vy_call_Label_backward(vy_state *s);
int vy_call_Label_step(vy_state *s, float l0, float l1);
int vy_call_Label_train(vy_state *s, float l0, float l1, float *out);
int vy_call_Label_pack(vy_state *s);
int vy_call_Label_predict8(vy_state *s);
int vy_call_main(vy_state *s, float *out);
#ifdef __cplusplus
}
#endif
#endif

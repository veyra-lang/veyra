#ifndef VEYRA_COMPILER_ABI
#define VEYRA_COMPILER_ABI
#include <stdint.h>
#define VEYRA_VERSION "0.4.0"
extern uint8_t *vx_source(void);
extern uint8_t *vx_output(void);
extern int32_t vx_inputCapacity(void);
extern int32_t vx_outputCapacity(void);
extern int32_t vx_tokenCapacity(void);
extern int32_t vx_configure(int32_t level, int32_t budget, int32_t tests);
extern int32_t vx_integerChecks(int32_t enabled);
extern int32_t vx_tracing(int32_t mode);
extern int32_t vx_traceUnit(int32_t length, int32_t start);
extern int32_t vx_chooseEntry(int32_t length);
extern int32_t vx_compile(int32_t length, int32_t target, int32_t maximum);
extern int32_t vx_compileAtomic(int32_t length, int32_t target, int32_t maximum);
extern int32_t vx_captureSnapshots(int32_t first);
extern int32_t vx_snapshotField(int32_t index, int32_t field);
extern int32_t vx_importPaths(int32_t first, int32_t end);
extern int32_t vx_errorOffset(void);
extern int32_t vx_diagnosticCount(void);
extern int32_t vx_selectDiagnostic(int32_t index);
extern int32_t vx_errorCode(void);
extern int32_t vx_errorWidth(void);
extern int32_t vx_errorText(int32_t part);
extern int32_t vx_choosePrefix(int32_t length);
extern int32_t vx_chooseShow(int32_t length);
extern int32_t vx_headerOffset(void);
extern int32_t vx_copyManifest(void);
extern int32_t vx_parallelism(int32_t lanes);

enum { WASM, PROGRAM, MODULE, METADATA, INSPECT, INSPECT_C, LIBRARY, DETACHED };
#endif

@echo off
rem Run in the source root with LLVM-MinGW on PATH. cmd handles byte streams.
setlocal
for %%I in (clang.exe) do set "VEYRA_CC=%%~$PATH:I"
if not defined VEYRA_CC (
    echo Put the LLVM-MinGW bin directory on PATH before building Veyra. 1>&2
    exit /b 1
)
if not exist build mkdir build
if not exist build exit /b 1
set "FLAGS=-O2 -std=c11 -ffp-contract=off -fno-math-errno"
"%VEYRA_CC%" %FLAGS% compiler\boot\prepare.c -o build\prepare.exe || exit /b 1
"%VEYRA_CC%" %FLAGS% compiler\boot\compare.c -o build\compare.exe || exit /b 1
build\prepare.exe > build\compiler.vey || exit /b 1
"%VEYRA_CC%" %FLAGS% compiler\boot\stage.c compiler\boot\seed.c -lm -o build\seed.exe || exit /b 1
build\seed.exe c < build\compiler.vey > build\stage1.c || exit /b 1
"%VEYRA_CC%" %FLAGS% compiler\boot\stage.c build\stage1.c -lm -o build\stage1.exe || exit /b 1
build\stage1.exe c < build\compiler.vey > build\veyra.c || exit /b 1
build\stage1.exe wasm < build\compiler.vey > build\veyra.wasm || exit /b 1
"%VEYRA_CC%" %FLAGS% -municode compiler\win32.c build\veyra.c -lm -o build\veyra.exe || exit /b 1
build\veyra.exe build build\compiler.vey --module-c -o build\rebuilt.c || exit /b 1
build\veyra.exe build build\compiler.vey --strip -o build\rebuilt.wasm || exit /b 1
build\compare.exe build\veyra.c build\rebuilt.c || exit /b 1
build\compare.exe build\veyra.wasm build\rebuilt.wasm || exit /b 1
build\veyra.exe test examples\factorial.vey --cc "%VEYRA_CC%" || exit /b 1
build\veyra.exe --version

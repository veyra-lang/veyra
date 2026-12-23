# Syntax reference

The following compact grammar describes source forms accepted by the 0.1 front end. Brackets mean optional, braces mean repetition, quoted items are literal punctuation or keywords. The [parser](https://github.com/veyra-lang/veyra/blob/main/src/parser.mjs) and [type checker](https://github.com/veyra-lang/veyra/blob/main/src/check.mjs) are authoritative for this preview.

## Declarations

```text
file         = { declaration | ";" } .
declaration  = function | constant | state | array | field | mask
             | tensor | network | packet | world | collection | test .
function     = [ "pub" ] [ "kernel" ] "fn" name "(" parameters ")"
               [ "->" result ] ( block | "=" expression ) .
parameters   = [ parameter { "," parameter } [ "," ] ] .
parameter    = name ":" scalar [ "=" expression ] .
scalar       = "int" | "real" | "double" | "bool" | "i32" | "f32" | "f64" .
result       = scalar | "void" .
constant     = "const" binding .
state        = "state" binding .
binding      = name [ ":" scalar ] "=" expression .
array        = "buffer" name ":" (scalar | "byte") "[" expression "]" .
collection   = ( "list" | "ring" ) name ":" scalar "[" expression "]"
             | "text" name "[" expression "]" .
mask         = "mask" name "[" expression "]" .
field        = "field" name "[" expression "]" "{" members "}" .
members      = member { "," member } [ "," ] .
member       = name ":" scalar .
tensor       = "tensor" name "[" expression [ "," expression ] "]" .
network      = "net" name "[" expression "]" "{" layer { layer } "}" .
layer        = expression activation [ "," | ";" ] .
activation   = "relu" | "tanh" | "sigmoid" | "linear" | "softmax" .
packet       = "packet" name "[" expression "]" "{" fields "}" .
fields       = wireField { "," wireField } [ "," ] .
wireField    = name ":" ( "int" | "real" | "bool" | "byte" ) .
world        = "world" name "[" expression "," expression "," expression "]"
               [ "chunk" expression ] "{" "air" "," name { "," name } [ "," ] "}" .
test         = "test" string [ sampleSet ] block .
sampleSet    = "for" name { "," name } "in" "samples" "(" integer
               [ "," "seed" ":" integer ] ")" .
```

A `kernel` function is public. Tests take no parameters. A packet ID, data capacity, tensor extent, layer width and world size must be known before execution. Default arguments are constant expressions. A `softmax` network layer is valid only at the output.

## Statements

```text
block        = "{" { statement [ ";" ] | ";" } "}" .
statement    = ( "let" | "var" ) binding
             | "assert" expression
             | "return" [ expression ]
             | "break" | "continue"
             | ( "if" | "unless" ) expression block [ "else" (block | ifStatement) ]
             | "guard" expression "else" block
             | "while" expression block
             | "repeat" expression block
             | "for" name "in" expression ( ".." | "..=" ) expression block
             | "for" name "in" maskName block
             | "for" [ name "," ] name "in" collectionName block
             | "for" name "," name [ "," name ] "in" worldName block
             | "each" name "in" fieldName block
             | place assignment expression
             | place "," place "=" expression "," expression
             | call .
assignment   = "=" | "+=" | "-=" | "*=" | "/=" | "%="
             | "&=" | "|=" | "^=" | "<<=" | ">>=" | ">>>=" .
```

A place designates mutable storage. Paired assignments take two distinct mutable scalar bindings. A whole mask accepts `=`, `&=`, `|=` and `^=`. A three-dimensional world assignment accepts `=`. The special set `Land.dirty` is iterable. A non-void function must return on all paths.

## Expressions

```text
expression   = binary [ "?" expression ":" expression ] .
binary       = unary { operator unary } .
unary        = ( "+" | "-" | "!" | "~" ) unary | postfix .
postfix      = atom { "." name | "[" indices "]" | "(" arguments ")" } .
atom         = name | number | "true" | "false" | string
             | "(" expression ")" | match
             | "if" expression "{" expression "}" "else" "{" expression "}" .
indices      = expression [ "," expression [ "," expression ] ] .
arguments    = [ argument { "," argument } [ "," ] ] .
argument     = [ name ":" ] expression .
match        = "match" expression "{" arm { "," arm } "," "_" "=>" expression [ "," ] "}" .
arm          = constantExpression "=>" expression .
```

Binary operators use [the precedence table](language.md#operator-order). The pipe requires a function name or call on its right. String literals are accepted as test names, by the byte-text operations and by [bounded text methods](collections.md). They have no general scalar type.

Names are case sensitive. Compiler-generated networks, packet codecs and world helpers use names derived from the declaration. Leave those names free. The compiler reserves identifiers beginning with `__v`, `_seq_` and `_textOp` for generated operations.

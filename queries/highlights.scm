; Literals and comments
(comment) @comment
(shebang) @comment
(string_literal) @string
(escape_sequence) @string.escape
(int_literal) @number
(float_literal) @number
(big_literal) @number
(char_literal) @character

; Types
(data_type) @type
(generic_type) @type
(scoped_type) @type
(tuple_type) @type
(function_type) @type
(curry_type) @type
(optional_type) @type
(mutable_type) @type
(result_type) @type
(ffi_type) @type
(dollar_type) @type

; Declarations
(var_declaration
  name: (dollar_identifier) @variable)

(type_declaration
  name: (dollar_identifier) @type)

(trait_declaration
  name: (dollar_identifier) @type)

(parameter
  (dollar_identifier) @variable.parameter)

; Identifiers
(identifier) @variable
(dollar_identifier) @variable
(scope_identifier) @module
(struct_field
  (identifier) @property)
(struct_field_type
  (identifier) @property)

; Member access and calls
(access_suffix) @property
(tagged_template_call
  caller: (identifier) @function)

; Annotations and scopes
(annotation) @attribute
(standalone_tag) @attribute
(named_scope) @attribute
(scope_arg) @variable

; Keywords
[
  "as"
  "as!"
  "as?"
  "break"
  "const"
  "continue"
  "curry"
  "defer"
  "drop"
  "dyn"
  "else"
  "emit"
  "error"
  "extern"
  "fn"
  "for"
  "if"
  "impl"
  "import"
  "in"
  "is"
  "let"
  "match"
  "move"
  "mut"
  "null"
  "return"
  "select"
  "spawn"
  "spawn@"
  "struct"
  "test"
  "trait"
  "try"
  "try!"
  "try!!"
  "try?"
  "type"
  "until"
] @keyword

; Operators
[
  "!="
  "!"
  "-"
  "->"
  "+"
  "-="
  "+="
  "*="
  "/="
  "%="
  "&="
  "|="
  "^="
  "&&="
  "||="
  "**="
  "<<="
  ">>="
  ":="
  "<-"
  "="
  "<"
  "<="
  ">"
  ">="
  ".."
  "..="
  "**"
  "*"
  "/"
  "%"
  "&"
  "|"
  "^"
  "&&"
  "||"
  "<<"
  ">>"
] @operator

; Punctuation
"=>" @punctuation.special
"|>" @punctuation.special
"|:" @punctuation.special
":<" @punctuation.bracket
"::" @punctuation.delimiter
"." @punctuation.delimiter
"," @punctuation.delimiter
":" @punctuation.delimiter
"@" @punctuation.special
"$" @punctuation.special

"(" @punctuation.bracket
")" @punctuation.bracket
"[" @punctuation.bracket
"]" @punctuation.bracket
"{" @punctuation.bracket
"}" @punctuation.bracket
"<" @punctuation.bracket
">" @punctuation.bracket

; Match and destructure patterns
(struct_field_pattern
  (identifier) @property)

(destructure_pattern
  (identifier) @property)

(enum_literal) @constant

(module_path) @module

(import_value) @module

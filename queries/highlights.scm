; Literals and comments
(comment) @comment
(shebang) @comment
(string_literal) @string
(string_content) @string
(escape_sequence) @string.escape
(template_interpolation) @string.special
(char_literal) @character
(int_literal) @number
(float_literal) @number
(big_literal) @number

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
(error_set_type) @type
(struct_type) @type
(enum_type) @type
(data_type
  (identifier) @type)
(enum_type
  (enum_variant
    (identifier) @constant))
(struct_type
  (struct_field_type
    (identifier) @property))

; Declarations
(var_declaration
  name: (dollar_identifier) @variable)

(type_declaration
  name: (_) @type)

(trait_declaration
  name: (dollar_identifier) @type)

(impl_declaration
  (data_type) @type)

(parameter
  (dollar_identifier) @variable.parameter)

(parameter
  (destructure_pattern
    (dollar_identifier) @variable.parameter))

(import_statement
  (module_path) @module)

(import_statement
  (import_value) @module)

; Patterns
(binding_pattern
  (dollar_identifier) @variable)

(destructure_pattern
  (identifier) @property)

(struct_field_pattern
  (identifier) @property)

(struct_field
  (identifier) @property)

(struct_field_type
  (identifier) @property)

(enum_literal) @constant
(error_variant
  (identifier) @constant)

(string_pattern_part
  (binding_pattern) @variable)

; Identifiers
(identifier) @variable
(dollar_identifier) @variable
(scope_identifier) @module
(module_path) @module
(scope_arg) @variable

; Access
(tagged_template_call
  caller: (identifier) @function)

(access_suffix
  (dollar_identifier) @property)

(index_suffix) @punctuation.delimiter
(call_suffix) @punctuation.delimiter
(member_suffix) @punctuation.delimiter

; Scopes
(annotation) @attribute
(standalone_tag) @attribute
(named_scope) @attribute
(type_annotation) @attribute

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

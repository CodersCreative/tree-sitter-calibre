; Scopes
[
  (block)
  (scope)
  (statement_list)
  (parameter_list)
  (match_declaration)
  (match_arm)
  (loop_declaration)
  (if_declaration)
  (select_statement)
  (select_arm)
  (func_expression)
  (fn_match_expression)
  (impl_declaration)
  (trait_declaration)
  (test_declaration)
] @scope

; Definitions
(var_declaration
  name: (dollar_identifier) @definition.var)

(type_declaration
  name: (_) @definition.type)

(trait_declaration
  name: (dollar_identifier) @definition.type)

(parameter
  (dollar_identifier) @definition.parameter)

(parameter
  (destructure_pattern
    (dollar_identifier) @definition.var))

(binding_pattern
  (dollar_identifier) @definition.var)

(destructure_declaration
  (destructure_pattern
    (dollar_identifier) @definition.var))

(destructure_assignment_expression
  (destructure_pattern
    (dollar_identifier) @definition.var))

(enum_variant
  (identifier) @definition.constant)

(error_variant
  (identifier) @definition.constant)

(extern_declaration
  (dollar_identifier) @definition.function)

(import_statement
  (module_path) @definition.module)

(import_statement
  (import_value) @definition.var)

(named_scope
  (identifier) @definition.namespace)

; References
(identifier_expression
  (identifier) @reference)

(scope_identifier) @reference

(access_suffix
  (dollar_identifier) @reference)

(enum_literal) @reference

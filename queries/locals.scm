; Scopes
[
  (block)
  (scope)
  (statement_list)
  (parameter_list)
  (match_declaration)
  (loop_declaration)
  (if_declaration)
  (func_expression)
] @scope

; Definitions
(var_declaration
  name: (_) @definition.var)

(type_declaration
  name: (_) @definition.type)

(trait_declaration
  name: (_) @definition.type)

(parameter
  (destructure_pattern
    (_) @definition.var))

(binding_pattern
  (_) @definition.var)

(destructure_declaration
  (destructure_pattern
    (_) @definition.var))

(destructure_assignment_expression
  (destructure_pattern
    (_) @definition.var))

(import_statement
  (module_path) @definition.module)

(import_statement
  (import_value) @definition.var)

(named_scope
  (identifier) @definition.namespace)

; References
(identifier_expression
  (identifier) @reference)

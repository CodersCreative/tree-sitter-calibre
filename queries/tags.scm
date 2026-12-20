; Definitions
(var_declaration
  name: (dollar_identifier) @definition.var)

(type_declaration
  name: (_) @definition.type)

(trait_declaration
  name: (dollar_identifier) @definition.type)

(func_expression) @definition.function

(fn_match_expression) @definition.function

(test_declaration) @definition.function

(extern_declaration
  (dollar_identifier) @definition.function)

(enum_variant
  (identifier) @definition.constant)

(error_variant
  (identifier) @definition.constant)

(import_statement
  (module_path) @definition.module)

(import_statement
  (import_value) @definition.var)

(named_scope
  (identifier) @definition.namespace)

; Definitions
(var_declaration
  name: (dollar_identifier) @definition.var)

(type_declaration
  name: (_) @definition.type)

(trait_declaration
  name: (dollar_identifier) @definition.type)

(import_statement
  (module_path) @definition.module)

(import_statement
  (import_value) @definition.var)

(enum_variant
  (identifier) @definition.var)

(error_variant
  (identifier) @definition.var)

(func_expression) @definition.function

(test_declaration) @definition.function

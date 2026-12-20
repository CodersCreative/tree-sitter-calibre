; Definitions
(var_declaration
  name: (_) @definition.var)

(type_declaration
  name: (_) @definition.type)

(trait_declaration
  name: (_) @definition.type)

(func_expression) @definition.function

(import_statement
  (module_path) @definition.module)

(import_statement
  (import_value) @definition.var)

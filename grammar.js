/**
 * @file A scripting language entirely made in rust for educational purposes
 * @author Creative Coders <officialccoders@gmail.com>
 * @license MIT
 */

/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

const PREC = {
  primary: 150,
  emit: 145,
  unary: 140,
  as: 130,
  power: 120,
  multiplicative: 110,
  additive: 100,
  shift: 90,
  bitwise: 80,
  is: 70,
  in: 50,
  comparative: 50,
  and: 40,
  or: 30,
  range: 20,
  pipe: 10,
  composite_literal: -1,
};

const multiplicativeOperators = ["*", "/", "%"];
const additiveOperators = ["+", "-"];
const bitwiseOperators = ["&", "|", "^"];
const shiftOperators = [">>", "<<"];
const comparativeOperators = ["=", "!=", "<", "<=", ">", ">="];
const rangeOperators = ["..", "..="];

const assignmentOperators = multiplicativeOperators
  .concat(additiveOperators)
  .concat(bitwiseOperators)
  .concat([">>", "<<", "&&", "||", "**"])
  .map((operator) =>
    typeof operator === "string" ? operator + "=" : operator,
  )
  .concat([":="]);

const terminator = ";";

const commaSep1 = (rule) => sep1(rule, ",");
const commaSep = (rule) => optional(commaSep1(rule));
const sep1 = (rule, separator) =>
  seq(rule, repeat(seq(separator, rule)), optional(separator));

module.exports = grammar({
  name: "calibre",

  word: ($) => $._identifier_token,

  extras: ($) => [/\s/, $.comment, $.shebang],

  conflicts: ($) => [
    [$.dollar_identifier, $.identifier_expression],
    
    [$.expression, $._member_root_atom],
    [$.expression, $._member_root_compound],
    [$._expression_rest, $._member_root_compound],
    [$._expression_rest, $._member_root_atom],
    [$.scope_identifier, $._cast_type],
    [$.identifier_expression, $.scope_identifier],
    [$.named_scope],
    [$.named_scope, $.standalone_tag],
    [$.annotation, $.standalone_tag],
    [$.generic_parameters, $.tuple_type],
    [$.generic_expression, $.struct_literal],
    [$.or_list, $.binary_expression],
    [$.member_expression, $.parens],
    [$.ternary, $.match_arm],
    [$.ternary, $.iter_expression],
    [$.ternary, $.generator_expression],
    [$.ternary, $.loop_type],
    [$.expression, $._iter_condition],
    [$.ternary, $._iter_condition],
    [$.call_suffix, $.parens],
    [$.member_suffix, $.parens],
    [$.string_literal, $.template_interpolation],
    [$.member_expression, $.member_suffix],
    [$.member_expression, $.enum_literal],
    [$.member_suffix, $.enum_literal],
    [$.member_expression, $.tuple_expression],
    [$.call_suffix, $.tuple_expression],
    [$.member_expression, $.list_literal],
    [$.index_suffix, $.list_literal],
    [$.match_arm_start, $.destructure_pattern],
    [$.match_arm_start, $.tuple_expression],
    [$.match_arm_start, $.struct_literal],
    [$.struct_field_pattern, $.destructure_pattern],
    [$._expression_rest, $.assignable_expression],
    [$._expression_rest, $._match_pattern_item],
  ],

  rules: {
    source_file: ($) => repeat($.delimited_statement),

    delimited_statement: ($) => seq($.statement, optional(terminator)),

    statement: ($) =>
      prec.left(
        10,
        choice(
          $.extern_declaration,
          $.var_declaration,
          $.destructure_declaration,
          $.impl_declaration,
          $.stop_statement,
          $.defer_statement,
          $.emit_statement,
          $.spawn_statement,
          $.select_statement,
          $.import_statement,
          $.test_declaration,
          $.type_declaration,
          $.trait_declaration,
          $.type_annotation,
          $.expression,
          $.annotation,
          $.standalone_tag,
          $.block,
          seq(choice("let", "const"), $.block),
        ),
      ),

    _identifier_token: (_) => /[a-zA-Z_][a-zA-Z0-9_]*/,

    identifier: ($) =>
      choice(
        $._identifier_token,
        "drop",
        "error",
      ),

    dollar_identifier: ($) =>
      choice(seq("$", $.identifier), $.identifier),

    identifier_expression: ($) =>
      choice($.identifier, seq("$", $.identifier)),

    generic_expression: ($) =>
      prec(
        PREC.primary,
        seq(
          choice($.identifier, seq("$", $.identifier)),
          repeat1(seq(":<", commaSep1($.generic_argument), ">")),
        ),
      ),

    field_identifier: ($) => alias($.identifier, $.field_identifier),
    scope_identifier: ($) => alias($.identifier, $.scope_identifier),

    // Literals
    string_literal: ($) =>
      prec(
        PREC.primary,
        choice(
          token(/"([^"\\{}\n]|\\.)*"/),
          seq(
            '"',
            repeat(
              choice(
                $.escape_sequence,
                $.template_interpolation,
                $.string_content,
                "{",
                "}",
              ),
            ),
            '"',
          ),
        ),
      ),

    string_content: (_) => /[^"\\{}\n]+/,

    escape_sequence: (_) => token.immediate(/\\./),

    template_interpolation: ($) => seq("{", $.expression, "}"),

    int_literal: (_) =>
      token(/[0-9][0-9_]*([eE][+-]?[0-9][0-9_]*)?[uib]?/),

    float_literal: (_) =>
      token(
        choice(
          /[0-9][0-9_]*\.[0-9][0-9_]*([eE][+-]?[0-9][0-9_]*)?/,
          /[0-9][0-9_]*([eE][+-]?[0-9][0-9_]*)?f/,
        ),
      ),

    big_literal: (_) =>
      token(/[0-9][0-9_]*(\.[0-9][0-9_]*)?([eE][+-]?[0-9][0-9_]*)?g/),

    char_literal: (_) =>
      token(
        seq(
          "'",
          choice(
            /[^'\\]/,
            /\\['"\\nter0]/,
            /\\x[0-9a-fA-F]{2}/,
            /\\u\{[0-9a-fA-F]{1,6}\}/,
          ),
          "'",
        ),
      ),

    literal: ($) =>
      choice(
        $.string_literal,
        $.int_literal,
        $.float_literal,
        $.big_literal,
        $.char_literal,
      ),

    comment: (_) =>
      token(choice(seq("//", /.*/), seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/"))),

    shebang: (_) => token(/#![^\n]*/),

    // Expressions
    expression: ($) => choice($.ternary, $._expression_rest),

    _expression_rest: ($) =>
      choice(
        $.not_expression,
        $.type_binary_expression,
        $.is_expression,
        $.binary_expression,
        $.try_expression,
        $.assignment_expression,
        $.pipe_expression,
        $.identifier_expression,
        $.generic_expression,
        $.func_expression,
        $.fn_match_expression,
        $.generator_expression,
        $.literal,
        "null",
        "$",
        $.parens,
        $.tuple_expression,
        $.list_literal,
        $.iter_expression,
        $.struct_literal,
        $.enum_literal,
        $.member_expression,
        $.tagged_template_call,
        $.curry_expression,
        $.memory_expression,
        $.dollar_call_expression,
        $.destructure_assignment_expression,
        $.if_declaration,
        $.match_declaration,
        $.loop_declaration,
        $.spawn_statement,
        $.select_statement,
      ),

    assignable_expression: ($) =>
      choice(
        $.identifier_expression,
        $.generic_expression,
        $.member_expression,
      ),

    destructure_assignment_expression: ($) =>
      prec(PREC.primary - 10, seq($.destructure_pattern, ":=", $.expression)),

    parens: ($) => prec(145, seq("(", $.expression, ")")),

    tuple_expression: ($) =>
      prec(
        PREC.primary,
        choice(
          seq("(", ")"),
          seq("(", $.expression, ",", commaSep($.expression), ")"),
        ),
      ),

    list_literal: ($) =>
      seq(optional($._list_element_type), "[", commaSep($.expression), "]"),

    iter_expression: ($) =>
      prec.left(
        PREC.primary,
        seq(
          optional($._list_element_type),
          "[",
          $.expression,
          optional("spawn"),
          "for",
          optional($.loop_type),
          repeat($._iter_condition),
          optional($._iter_until),
          "]",
        ),
      ),

    struct_literal: ($) =>
      prec(
        PREC.primary,
        choice(
          seq(".", "(", commaSep($.expression), ")"),
          seq(
            choice($.identifier_expression, $.generic_expression, "."),
            "{",
            commaSep($.struct_field),
            "}",
          ),
        ),
      ),

    struct_field: ($) =>
      choice(
        seq("..", $.expression),
        seq($.identifier, optional(seq(":", $.expression))),
      ),

    enum_literal: ($) =>
      prec.right(
        PREC.primary,
        seq(
          ".",
          choice($.dollar_identifier, $.int_literal),
          optional(seq(":", $.expression)),
        ),
      ),

    member_expression: ($) =>
      prec.left(
        PREC.primary + 10,
        choice(
          seq(
            field("root", choice($.identifier_expression, $.generic_expression)),
            $.member_suffix,
          ),
          seq(
            field("root", $._member_root_atom),
            $.member_first_suffix,
          ),
          seq(
            field("root", $._member_root_compound),
            choice($.member_first_suffix, $.call_suffix),
          ),
          seq($.member_expression, $.member_suffix),
        ),
      ),

    _member_root_atom: ($) =>
      choice(
        $.literal,
        "null",
        $.list_literal,
        $.iter_expression,
        $.struct_literal,
        $.enum_literal,
      ),

    _member_root_compound: ($) =>
      choice(
        "$",
        $.parens,
        $.tuple_expression,
        $.func_expression,
        $.fn_match_expression,
        $.generator_expression,
        $.if_declaration,
        $.match_declaration,
        $.loop_declaration,
        $.curry_expression,
        $.memory_expression,
        $.dollar_call_expression,
        $.try_expression,
        $.type_binary_expression,
        $.is_expression,
      ),

    member_first_suffix: ($) =>
      choice(
        $.access_suffix,
        $.mutable_suffix,
        $.call_suffix,
        $.index_suffix,
      ),

    member_suffix: ($) =>
      choice(
        $.access_suffix,
        $.mutable_suffix,
        $.call_suffix,
        $.index_suffix,
      ),


    access_suffix: ($) =>
      prec.dynamic(
        1,
        prec.right(
          PREC.primary + 20,
          seq(
            choice(".", "::"),
            choice($.dollar_identifier, $.int_literal),
            optional(seq(":", optional($.expression))),
          ),
        ),
      ),

    mutable_suffix: ($) =>
      prec.dynamic(1, prec(PREC.primary + 20, seq(".", "mut"))),

    call_suffix: ($) =>
      prec.dynamic(
        1,
        prec(PREC.primary + 20, seq("(", commaSep($.call_argument), ")")),
      ),

    index_suffix: ($) =>
      prec.dynamic(
        1,
        prec.right(
          PREC.primary + 20,
          seq(
            "[",
            optional($.expression),
            optional(seq(choice("..", "..="), optional($.expression))),
            choice(token.immediate("]!"), "]"),
          ),
        ),
      ),

    call_argument: ($) =>
      choice(seq($.dollar_identifier, ":", $.expression), $.expression),

    tagged_template_call: ($) =>
      prec.left(
        10,
        seq(
          field("caller", $.identifier),
          $.string_literal,
          optional(seq("<", "(", commaSep($.expression), ")")),
        ),
      ),

    // Functions
    func_expression: ($) =>
      seq(
        "fn",
        field("generics", optional($.generic_parameters)),
        field("parameters", optional($.parameter_list)),
        field("result", optional(seq("->", $.data_type))),
        field("body", $.block),
      ),

    fn_match_expression: ($) =>
      seq(
        "fn",
        "match",
        field("var_type", optional(choice("mut", "const", "let"))),
        field("generics", optional($.generic_parameters)),
        field("type", optional($.data_type)),
        field("default", optional(seq("=", $.expression))),
        field("return", optional(seq("->", $.data_type))),
        "{",
        commaSep($.match_arm),
        "}",
      ),

    generator_expression: ($) =>
      prec.left(
        PREC.primary,
        seq(
          "fn",
          "(",
          $.expression,
          "for",
          optional($.loop_type),
          repeat($._iter_condition),
          optional($._iter_until),
          ")",
          optional(seq("->", $.data_type)),
        ),
      ),

    generic_parameters: ($) =>
      prec(
        PREC.primary + 10,
        seq(
          "<",
          commaSep(seq($.dollar_identifier, optional(seq(":", $.identifier)))),
          ">",
        ),
      ),

    parameter_list: ($) => seq("(", commaSep($.parameter), ")"),

    parameter: ($) =>
      choice(
        seq(
          repeat1(
            seq(optional(choice("mut", "const", "let")), $.dollar_identifier),
          ),
          field("type", optional(seq(":", $.data_type))),
          field("default", optional(seq(choice("=", ":="), $.expression))),
        ),
        seq(
          $.destructure_pattern,
          field("type", optional(seq(":", $.data_type))),
          field("default", optional(seq(choice("=", ":="), $.expression))),
        ),
      ),

    // Scopes
    block: ($) =>
      prec.left(
        seq("=>", optional($.named_scope), choice($.scope, $.statement)),
      ),

    scope: ($) =>
      prec(
        PREC.primary,
        choice(
          seq("{", "{", repeat($.delimited_statement), "}", "}"),
          seq("{", optional($.statement_list), "}"),
        ),
      ),

    statement_list: ($) => repeat1($.delimited_statement),

    named_scope: ($) =>
      prec(2, seq("@", $.identifier, optional(seq("[", commaSep($.scope_arg), "]")))),

    scope_arg: ($) =>
      seq(
        "$",
        optional($.identifier),
        ":=",
        choice($.expression, seq("type", ":", $.data_type)),
      ),

    // Declarations
    var_declaration: ($) =>
      prec.left(
        -50,
        seq(
          choice(seq("let", optional("mut")), "const"),
          field("name", $.dollar_identifier),
          field("type", optional(seq(":", $.data_type))),
          field("value", optional(seq(choice("=", ":="), $.statement))),
        ),
      ),

    destructure_declaration: ($) =>
      prec.left(-50, seq("let", $.destructure_pattern, ":=", $.expression)),

    destructure_pattern: ($) =>
      prec(
        2,
        choice(
        seq(
          "(",
          commaSep(
            choice(
              "..",
              seq(optional(choice("mut", "const", "let")), $.dollar_identifier),
            ),
          ),
          ")",
        ),
        seq(
          "{",
          commaSep(
            seq(
              $.identifier,
              optional(
                seq(":", optional(choice("mut", "const", "let")), $.dollar_identifier),
              ),
            ),
          ),
          "}",
        ),
        ),
      ),

    loop_declaration: ($) =>
      prec.left(
        seq(
          "for",
          field("type", optional($.loop_type)),
          field("label", optional(seq("@", $.dollar_identifier))),
          field("body", $.block),
          field("otherwise", optional(seq("else", $.block))),
          field("until", optional(seq("until", $.expression))),
        ),
      ),

    loop_type: ($) =>
      prec.left(
        choice(
          prec(
            PREC.in + 10,
            seq(
              field(
                "name",
                choice($.identifier_expression, $.destructure_pattern),
              ),
              "in",
              field("value", $._expression_rest),
            ),
          ),
          $.if_let_comparison,
          $.expression,
        ),
      ),

    if_declaration: ($) =>
      prec.left(
        seq(
          "if",
          field("comparison", choice($.if_let_comparison, $.expression)),
          field("then", $.block),
          field(
            "otherwise",
            optional(
              seq("else", choice($.if_declaration, $.block, $.scope)),
            ),
          ),
        ),
      ),

    if_let_comparison: ($) =>
      seq(
        "let",
        field("patterns", $.or_list),
        "<-",
        field("value", $.expression),
      ),

    match_declaration: ($) =>
      prec.left(
        PREC.primary + 10,
        seq(
          "match",
          optional(field("value", $._match_value)),
          "{",
          seq(
            repeat(seq($.match_arm, ",")),
            optional($.match_arm),
            optional(","),
          ),
          "}",
        ),
      ),

    _match_value: ($) =>
      choice(
        prec(PREC.primary + 20, $.struct_literal),
        prec(PREC.primary + 20, $.member_expression),
        prec(PREC.primary + 20, $.identifier_expression),
        prec(PREC.primary + 20, $.generic_expression),
        $.expression,
      ),

    match_arm: ($) =>
      seq(
        field("values", $.or_list),
        field("conditionals", repeat(seq("if", $.expression))),
        field("body", $.block),
      ),

    or_list: ($) => prec.left(1, sep1($.match_arm_start, "|")),

    match_arm_start: ($) =>
      prec(
        PREC.primary + 20,
        choice(
          // is
          seq(
            "is",
            choice(
              seq(".", $.dollar_identifier),
              seq($.data_type, optional(seq(".", $.dollar_identifier))),
            ),
          ),
          // in
          seq("in", $._expression_rest),
          // String
          seq($.string_pattern_part, repeat1(seq("&", $.string_pattern_part))),
          $.string_literal,
          // Rest
          seq("..", optional(seq(":", $.binding_pattern))),
          // Tuple
          prec.dynamic(
            100,
            seq("(", commaSep($._match_pattern_item), ")"),
          ),
          // List
          prec.dynamic(
            100,
            seq("[", commaSep($._match_pattern_item), "]"),
          ),
          // Struct
          prec.dynamic(
            100,
            seq("{", commaSep($.struct_field_pattern), "}"),
          ),
          // Destructure
          prec.dynamic(-100, $.destructure_pattern),
          // Enum
          seq(".", $.dollar_identifier, optional(seq(":", $.match_arm_start))),
          // @
          seq($.binding_pattern, "@", $.match_arm_start),
          // Active
          seq($._expression_rest, ":", $.match_arm_start),
          // Binding
          $.binding_pattern,
          // value
          $._expression_rest,
        ),
      ),

    _iter_condition: ($) => prec.dynamic(1000, seq("if", $._expression_rest)),

    _iter_until: ($) => seq("until", $._expression_rest),

    _match_pattern_item: ($) =>
      prec.dynamic(
        100,
        choice($.match_arm_start, $.literal, $.binding_pattern),
      ),

    string_pattern_part: ($) =>
      prec(2, choice($.string_literal, $.binding_pattern)),

    struct_field_pattern: ($) =>
      seq(
        $.identifier,
        optional(
          seq(
            ":",
            choice(
              seq($._match_pattern_item, repeat(seq("|", $._match_pattern_item))),
              $.binding_pattern,
              $.expression,
            ),
          ),
        ),
      ),

    binding_pattern: ($) =>
      seq(optional(choice("mut", "const", "let")), $.dollar_identifier),

    // Flow
    stop_statement: ($) =>
      prec.right(
        50,
        choice(
          seq(
            "break",
            optional(seq("@", $.dollar_identifier)),
            optional($.expression),
          ),
          seq("continue", optional(seq("@", $.dollar_identifier))),
          seq("return", optional($.expression)),
        ),
      ),

    defer_statement: ($) =>
      prec.right(seq("defer", choice(seq("return", optional($.expression)), $.expression))),

    emit_statement: ($) =>
      prec.left(
        PREC.emit,
        seq(
          "emit",
          choice(
            seq($.expression, choice("<-", "->"), $.expression),
            seq(optional(seq("@", $.identifier)), $.expression),
          ),
        ),
      ),

    spawn_statement: ($) =>
      seq(
        choice("spawn", "spawn@"),
        choice(
          seq("{", commaSep(choice($.expression, $.block)), "}"),
          $.expression,
          $.block,
        ),
      ),

    select_statement: ($) =>
      seq("select", "{", commaSep($.select_arm), "}"),

    select_arm: ($) =>
      choice(
        seq($.identifier, $.block),
        seq($.expression, "<-", $.expression, $.block),
        seq($.expression, "->", $.expression, $.block),
      ),

    // Misc
    type_declaration: ($) =>
      seq(
        "type",
        field(
          "name",
          seq(
            $.dollar_identifier,
            optional(seq(":<", commaSep1($.data_type), ">")),
          ),
        ),
        ":=",
        field("definition", $.type_definition),
      ),


    type_definition: ($) =>
      choice($.error_set_type, $.struct_type, $.enum_type, $.data_type),

    error_set_type: ($) =>
      prec.right(
        2,
        choice(
        seq(
          "error",
          "{",
          commaSep($.error_variant),
          "}",
          repeat(seq("||", $.error_set_part)),
        ),
        seq($.data_type, repeat1(seq("||", $.error_set_part))),
        ),
      ),

    error_set_part: ($) =>
      prec(
        2,
        choice(
          seq("error", "{", commaSep($.error_variant), "}"),
          $.data_type,
        ),
      ),

    error_variant: ($) =>
      seq(
        repeat($.standalone_tag),
        repeat1($.identifier),
        optional(seq(":", $.data_type)),
        optional(seq(choice("=", ":="), $.expression)),
      ),

    struct_type: ($) =>
      prec.right(
        seq(
        "struct",
        optional(
          choice(
            seq("{", commaSep($.struct_field_type), "}"),
            seq("(", commaSep($.tuple_field_type), ")"),
          ),
        ),
        ),
      ),

    struct_field_type: ($) =>
      seq(
        repeat($.standalone_tag),
        repeat1($.identifier),
        ":",
        $.data_type,
        optional(seq("=", $.expression)),
      ),

    tuple_field_type: ($) => seq(repeat($.standalone_tag), $.data_type),

    enum_type: ($) => seq("enum", "{", commaSep($.enum_variant), "}"),

    enum_variant: ($) =>
      seq(
        repeat($.standalone_tag),
        repeat1($.identifier),
        optional(seq(":", $.data_type)),
        optional(seq("=", $.expression)),
      ),

    annotation: ($) =>
      seq(
        "@",
        $.identifier,
        optional(
          seq(
            "(",
            commaSep(choice($.identifier_expression, $.literal, $.member_expression)),
            ")",
          ),
        ),
        choice(
          $.var_declaration,
          $.destructure_declaration,
          $.type_declaration,
          $.impl_declaration,
          $.import_statement,
          $.test_declaration,
          $.extern_declaration,
          $.trait_declaration,
          $.func_expression,
          $.fn_match_expression,
        ),
      ),

    standalone_tag: ($) =>
      seq(
        "@",
        $.identifier,
        optional(
          seq(
            "(",
            commaSep(
              choice($.identifier_expression, $.literal, $.member_expression),
            ),
            ")",
          ),
        ),
      ),

    import_statement: ($) =>
      prec.right(
        seq(
          "import",
          choice(
            seq("*", "from", $.module_path),
            seq(
              choice(
                $.dollar_identifier,
                seq("(", commaSep($.import_value), ")"),
              ),
              optional(seq("as", $.dollar_identifier)),
              optional(seq("from", $.module_path)),
            ),
            $.module_path,
          ),
        ),
      ),

    import_value: ($) =>
      choice("*", seq($.dollar_identifier, optional(seq("as", $.dollar_identifier)))),

    module_path: ($) =>
      prec.left(
        1,
        seq($.dollar_identifier, repeat(seq("::", $.dollar_identifier))),
      ),

    test_declaration: ($) => seq("test", $.string_literal, $.block),

    extern_declaration: ($) =>
      prec.right(
        seq(
        "extern",
        $.string_literal,
        "const",
        $.dollar_identifier,
        ":=",
        "fn",
        optional(seq("(", commaSep($.data_type), ")")),
        optional(seq("->", $.data_type)),
        "from",
        $.string_literal,
        optional(seq("as", $.string_literal)),
        ),
      ),

    type_annotation: ($) => seq("type", ":", $.data_type),

    trait_declaration: ($) =>
      seq(
        "trait",
        field("name", $.dollar_identifier),
        optional($.generic_parameters),
        "{",
        repeat($.delimited_statement),
        "}",
      ),

    impl_declaration: ($) =>
      seq(
        "impl",
        optional($.generic_parameters),
        $._impl_type,
        optional(seq("for", $.data_type)),
        "{",
        repeat($.delimited_statement),
        "}",
      ),

    _impl_type: ($) =>
      choice(
        $.identifier,
        $.generic_type,
        $.scoped_type,
        $.dollar_type,
        $.ffi_type,
        seq($._impl_type, "?"),
        prec.left(1, seq($._impl_type, "!", $._impl_type)),
        prec(2, seq($._impl_type, ".", "mut")),
      ),

    // Types
    data_type: ($) =>
      prec.left(
        PREC.primary,
        choice(
          "null",
          "dyn",
          $.identifier,
          $.generic_type,
          $.scoped_type,
          $.tuple_type,
          $.function_type,
          $.curry_type,
          $.ffi_type,
          $.dollar_type,
          $.optional_type,
          $.mutable_type,
          $.result_type,
        ),
      ),

    generic_type: ($) =>
      prec(
        PREC.primary + 10,
        seq(
          choice($.identifier, seq("$", $.identifier), "dyn"),
          ":<",
          commaSep1($.generic_argument),
          ">",
        ),
      ),

    scoped_type: ($) =>
      prec.left(PREC.primary + 10, seq($.scope_identifier, "::", $.data_type)),

    tuple_type: ($) => seq("<", commaSep1($.data_type), ">"),

    function_type: ($) =>
      prec.right(
        seq(
          "fn",
          optional(seq("(", commaSep($.data_type), ")")),
          optional(seq("->", $.data_type)),
        ),
      ),

    curry_type: ($) =>
      prec.right(
        seq("curry", $.data_type, repeat1(seq("->", $.data_type))),
      ),

    optional_type: ($) => prec.left(10, seq($.data_type, "?")),

    mutable_type: ($) => prec.left(10, seq($.data_type, ".", "mut")),

    result_type: ($) =>
      prec.left(
        10,
        choice(seq("!", $.data_type), seq($.data_type, "!", $.data_type)),
      ),

    ffi_type: ($) => prec(2, seq("@", $.identifier)),

    dollar_type: ($) => prec(2, seq("$", $.identifier)),

    _cast_type: ($) =>
      choice(
        "null",
        "dyn",
        $.dollar_type,
        $.identifier,
        $._cast_generic_type,
        $._cast_scoped_type,
        $._cast_tuple_type,
        seq($._cast_type, "?"),
      ),

    _cast_generic_type: ($) =>
      prec(
        PREC.primary + 10,
        seq(
        choice($.identifier, seq("$", $.identifier), "dyn"),
        ":<",
        commaSep1($.generic_argument),
        ">",
        ),
      ),

    _cast_scoped_type: ($) =>
      prec.left(PREC.primary + 10, seq($.scope_identifier, "::", $._cast_type)),

    _cast_tuple_type: ($) => seq("<", commaSep1($._cast_type), ">"),

    _list_element_type: ($) =>
      choice(
        $._cast_generic_type,
        $._cast_scoped_type,
        $._cast_tuple_type,
      ),

    generic_argument: ($) => choice($.int_literal, $.data_type),

    // Operators
    ternary: ($) =>
      prec(
        PREC.primary,
        prec.left(
          seq(
            $.expression,
            choice(
              seq("if?", $.expression),
              seq("if!", $.expression, "else", $.expression),
              seq("if", $.expression, "else", $.expression),
            ),
          ),
        ),
      ),

    assignment_expression: ($) =>
      prec.right(
        -10,
        seq(
          field("left", $.assignable_expression),
          field("operator", choice(...assignmentOperators)),
          field("right", $.statement),
        ),
      ),

    try_expression: ($) =>
      prec(
        -10,
        prec.left(
          seq(
            choice("try", "try!", "try!!", "try?"),
            $.expression,
            optional(
              seq(optional(seq(":", $.dollar_identifier)), $.block),
            ),
          ),
        ),
      ),

    pipe_expression: ($) =>
      prec.left(
        PREC.pipe,
        seq(
          $.expression,
          repeat1(
            seq(choice("|>", seq("|:", $.identifier, ">")), $.expression),
          ),
        ),
      ),

    not_expression: ($) =>
      prec(
        PREC.unary,
        seq(field("operator", choice("-", "!")), field("operand", $.expression)),
      ),

    type_binary_expression: ($) =>
      choice(
        ...[
          [PREC.as, "as"],
          [PREC.as, "as!"],
          [PREC.as, "as?"],
        ].map(([p, op]) =>
          _binary_op(
            p,
            field("left", $.expression),
            op,
            field("type", $._cast_type),
          ),
        ),
      ),

    is_expression: ($) =>
      prec.left(
        PREC.is,
        seq(
          field("left", $.expression),
          "is",
          choice(
            seq(".", $.dollar_identifier),
            seq($._cast_type, optional(seq(".", $.dollar_identifier))),
          ),
        ),
      ),

    binary_expression: ($) =>
      choice(
        ...[
          [PREC.multiplicative, choice(...multiplicativeOperators)],
          [PREC.additive, choice(...additiveOperators)],
          [PREC.comparative, choice(...comparativeOperators)],
          [PREC.shift, choice(...shiftOperators)],
          [PREC.bitwise, choice(...bitwiseOperators)],
          [PREC.and, "&&"],
          [PREC.or, "||"],
          [PREC.range, choice(...rangeOperators)],
          [PREC.power, "**"],
          [PREC.in, "in"],
        ].map(([p, op]) =>
          _binary_op(
            p,
            field("left", $.expression),
            op,
            field("right", $.statement),
          ),
        ),
      ),

    curry_expression: ($) => prec(PREC.primary - 10, seq("curry", $.expression)),

    memory_expression: ($) =>
      prec(
        PREC.primary - 10,
        choice(
          seq("drop", $.dollar_identifier),
          seq(choice("move", "clone"), $.expression),
        ),
      ),

    dollar_call_expression: ($) =>
      prec(
        PREC.primary - 10,
        seq(
          "$(",
          commaSep(
            choice(seq($.dollar_identifier, ":", $.expression), $.expression),
          ),
          ")",
        ),
      ),
  },
});

function _binary_op(precedence, left, operator, right) {
  return prec.left(precedence, seq(left, field("operator", operator), right));
}

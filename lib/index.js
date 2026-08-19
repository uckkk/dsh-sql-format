// dsh-sql-format — SQL 格式化（DeepSeek Harness）。
// SQL 关键字大写、主要子句换行缩进。纯 Node（不解析语义）。
import { defineTool } from "@deepseek-ai/dsh-tools";

const name = "SQL 格式化";
const inject = ["tools"];

const KEYWORDS = /\b(select|from|where|and|or|join|left join|right join|inner join|outer join|on|group by|order by|having|limit|offset|insert into|values|update|set|delete from|create table|alter table|drop table|union|union all|as|distinct|count|sum|avg|min|max|case|when|then|else|end|is null|is not null|not|null|in|like|between|asc|desc)\b/gi;

function format(sql) {
  const s = String(sql).trim().replace(/\s+/g, " ");
  const lines = [];
  const clauses = /\b(select|from|where|group by|order by|having|limit|offset|left join|right join|inner join|join|union|union all|insert into|values|update|set|delete from|create table|alter table|drop table|and|or|on)\b/gi;
  // 在这些子句前换行
  const withBreaks = s.replace(clauses, (m) => `\n${m}`);
  const parts = withBreaks.split("\n").map((l) => l.trim()).filter(Boolean);
  // 关键字大写
  const formatted = parts.map((l) => l.replace(KEYWORDS, (m) => m.toUpperCase())).join("\n");
  return formatted;
}

async function apply(ctx, _config) {
  ctx.tools.register(defineTool({
    name: "format_sql",
    description:
      "格式化 SQL：主要子句（SELECT/FROM/WHERE/JOIN/GROUP BY/ORDER BY 等）换行，关键字大写，便于阅读。`sql` 传 SQL 语句。",
    parameters: {
      sql: { type: "string", required: true, description: "SQL 语句。" },
    },
    output: {
      schema: { type: "object", additionalProperties: false, properties: { result: { type: "string", required: true } } },
      render: (_args, value) => [{ type: "text", text: value.result.slice(0, 3000) }],
    },
    execute: async (args) => ({ result: format(args.sql) }),
  }));
}

export { apply, inject, name };

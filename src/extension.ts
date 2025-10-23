import * as vscode from "vscode";
import * as sql from "mssql";

let connectionPool: sql.ConnectionPool | null = null;

async function connectToDatabase(): Promise<void> {
  const config: sql.config = {
    user: process.env.DB_USER || "sa",
    password: process.env.DB_PASS || "Str0ngP@ssword123!",
    server: process.env.DB_SERVER || "127.0.0.1",
    database: process.env.DB_NAME || "testdb",
    options: {
      encrypt: true,
      trustServerCertificate: true,
    },
  };

  try {
    connectionPool = await sql.connect(config);
    vscode.window.showInformationMessage("Connected to MSSQL successfully!");
  } catch (err) {
    vscode.window.showErrorMessage(`Connection failed: ${err}`);
  }
}

interface QueryInput {
  prompt: string;
}

class MSSQLQueryTool implements vscode.LanguageModelTool<QueryInput> {
  async prepareInvocation(
    options: vscode.LanguageModelToolInvocationPrepareOptions<QueryInput>
  ) {
    return {
      invocationMessage: `Preparing to query MSSQL with: ${options.input.prompt}`,
    };
  }

  async invoke(options: vscode.LanguageModelToolInvocationOptions<QueryInput>) {
    if (!connectionPool) {
      throw new Error(
        'Not connected to MSSQL. Run "Connect to MSSQL Database" first.'
      );
    }

    const { prompt } = options.input;

    // Special case: user asks for table list
    if (/tables/i.test(prompt)) {
      const result = await connectionPool
        .request()
        .query(
          "SELECT TABLE_NAME FROM INFORMATION_SCHEMA.TABLES WHERE TABLE_TYPE='BASE TABLE';"
        );
      const tables = result.recordset.map((r) => r.TABLE_NAME).join(", ");
      return new vscode.LanguageModelToolResult([
        new vscode.LanguageModelTextPart(`Tables in database: ${tables}`),
      ]);
    }

    // Use Copilot to generate SQL
    const model = (await vscode.lm.selectChatModels())[0];
    const messages = [
      vscode.LanguageModelChatMessage.User(
        `Generate a valid SQL SELECT query for Microsoft SQL Server based on this request: "${prompt}". 
            Only output the SQL query, no explanations or formatting.`
      ),
    ];

    const response = await model.sendRequest(messages, {});
    let sqlQuery = "";
    for await (const fragment of response.text) sqlQuery += fragment;

    // 🧼 Clean Copilot’s response
    sqlQuery = sqlQuery
      .replace(/```sql/gi, "")
      .replace(/```/g, "")
      .replace(/[\r\n]+/g, " ")
      .replace(/\s{2,}/g, " ")
      .trim();

    console.log("Executing SQL:", sqlQuery);

    try {
      const queryResult = await connectionPool.request().query(sqlQuery);
      const formatted = JSON.stringify(queryResult.recordset, null, 2);
      return new vscode.LanguageModelToolResult([
        new vscode.LanguageModelTextPart(
          `✅ Executed:\n${sqlQuery}\n\nResults:\n${formatted}`
        ),
      ]);
    } catch (err: any) {
      return new vscode.LanguageModelToolResult([
        new vscode.LanguageModelTextPart(
          `❌ SQL execution failed:\n${sqlQuery}\n\nError: ${err.message}`
        ),
      ]);
    }
  }
}

export function activate(context: vscode.ExtensionContext) {
  const connectCommand = vscode.commands.registerCommand(
    "mssqlQueryAssistant.connect",
    connectToDatabase
  );

  const tool = new MSSQLQueryTool();
  const disposableTool = vscode.lm.registerTool(
    "mssqlQueryAssistant_queryTool",
    tool
  );

  context.subscriptions.push(connectCommand, disposableTool);

  vscode.window.showInformationMessage("MSSQL Query Assistant activated!");
}

export function deactivate() {
  if (connectionPool) connectionPool.close();
}

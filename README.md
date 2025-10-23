# 🧠 MSSQL Query Assistant — GitHub Copilot Data Connector for VS Code

## Overview

**MSSQL Query Assistant is a Visual Studio Code extension that connects **GitHub Copilot** directly to a **Microsoft SQL Server** database.  
It allows developers, data analysts, and engineers to **ask natural-language questions** about their data and receive **automatically generated SQL queries and results\*\* — all within VS Code.

Instead of switching between documentation and SQL editors, you can simply ask Copilot:

> 💬 “Show me all inactive users”  
> 💬 “List all tables in the database”  
> 💬 “Give me the columns of Products table”

and the extension will translate your request into a valid SQL query, execute it securely, and return the results.

---

## Features

✅ **Natural language → SQL generation**  
Copilot generates SQL queries based on plain-English questions.

✅ **Schema exploration**  
Ask about tables or columns in your database.

✅ **Direct MSSQL integration**  
Uses the official [`mssql`](https://www.npmjs.com/package/mssql) npm package for database connectivity.

✅ **Local and private**  
Your data never leaves your system — the extension connects locally and executes queries on your behalf.

---

## Prerequisites

Before building and running the extension, ensure you have:

- [Node.js (LTS)](https://nodejs.org/)
- [Visual Studio Code](https://code.visualstudio.com/)
- [GitHub Copilot Chat](https://github.com/features/copilot)
- Local or network-accessible **Microsoft SQL Server** instance
- (Optional) `vsce` for packaging:
  ```bash
  npm install -g vsce
  ```

## Getting Started

### 1. Clone the repository

```bash
git clone https://github.com/SiarheiAbr/mssql-query-assistant.git
cd mssql-query-assistant
```

### 2. Install dependencies

```bash
npm install
```

### 3. Build the extension

Compile the TypeScript source:

```bash
npm run compile
```

If you prefer automatic rebuilds while developing:

```bash
npm run watch
```

### 4. Run in debug mode

- Start the Extension Development Host:
- Open the project folder in VS Code
- Press F5 to launch a new VS Code window where your extension will be active
- In the new window, open the Command Palette (Ctrl+Shift+P)
- Run the command:

```bash
Connect to MSSQL Database
```

### 5. Use in Copilot Chat

Once connected, open Copilot Chat in the Extension Development Host window and type:

```bash
#mssql What tables are in the database?
```

or

```bash
#mssql Give me the columns of Products table?
```

The extension will generate and execute SQL queries automatically.

## Local Installation (Optional)

If you want to install the built extension locally (without debugging):

```bash
vsce package
code --install-extension mssql-query-assistant-1.0.0.vsix
```

To update:

```bash
code --install-extension mssql-query-assistant-1.0.1.vsix --force
```

## Environment Configuration

The extension reads connection parameters from environment variables:

```bash
DB_SERVER=localhost
DB_USER=sa
DB_PASS=yourStrong(!)Password
DB_NAME=SampleDB
```

You can set these before starting VS Code, or modify the configuration directly in src/extension.ts for testing.

## Folder Structure

mssql-query-assistant/
│
├── src/
│ └── extension.ts # main logic and Copilot tool registration
│
├── package.json # extension manifest and commands
├── tsconfig.json # TypeScript config
├── README.md # project documentation
└── .vscode/
└── launch.json # debug configuration

## Troubleshooting

- “Cannot find module ‘mssql’” → run npm install mssql
- “Invalid tool ID” → ensure the tool name uses only letters/numbers/underscores
- Copilot doesn’t trigger the tool → prefix prompts with #mssql
- SQL errors → check Debug Console for sanitized query output
- TypeScript build errors → remove src/test/extension.test.ts or install Mocha types:

```bash
npm install --save-dev mocha @types/mocha
```

import { pool } from './pool.js';

const SAMPLE_TODOS = [
  {
    title: 'Design PostgreSQL schema & indexes',
    description:
      'Define the todos table with UUID primary key, priority check constraint, and updated_at trigger.',
    completed: true,
    priority: 'high',
    category: 'Backend',
    due_date: null,
  },
  {
    title: 'Implement REST API endpoints with Zod validation',
    description:
      'Add CRUD routes, status/priority/search filtering, and centralized error handling.',
    completed: true,
    priority: 'high',
    category: 'Backend',
    due_date: null,
  },
  {
    title: 'Review pull requests and responsive layout',
    description:
      'Test mobile breakpoints, keyboard shortcuts, and empty/loading states.',
    completed: false,
    priority: 'medium',
    category: 'Frontend',
    due_date: new Date(Date.now() + 86_400_000).toISOString().slice(0, 10),
  },
  {
    title: 'Write API integration & unit tests',
    description:
      'Cover validation failures, 404 responses, and happy-path CRUD endpoints.',
    completed: false,
    priority: 'medium',
    category: 'Testing',
    due_date: new Date(Date.now() + 2 * 86_400_000).toISOString().slice(0, 10),
  },
  {
    title: 'Prepare deployment environment variables',
    description: 'Verify DATABASE_URL, CORS_ORIGIN, and production build scripts.',
    completed: false,
    priority: 'low',
    category: 'DevOps',
    due_date: new Date(Date.now() + 4 * 86_400_000).toISOString().slice(0, 10),
  },
];

async function seed(): Promise<void> {
  const shouldReset = process.argv.includes('--reset');

  if (shouldReset) {
    await pool.query('TRUNCATE TABLE todos RESTART IDENTITY');
  } else {
    const existing = await pool.query<{ count: string }>(
      'SELECT COUNT(*)::text AS count FROM todos'
    );
    if (Number(existing.rows[0]?.count ?? 0) > 0) {
      console.log('Todos table already has data. Pass --reset to re-seed.');
      return;
    }
  }

  for (const todo of SAMPLE_TODOS) {
    await pool.query(
      `INSERT INTO todos (title, description, completed, priority, category, due_date)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        todo.title,
        todo.description,
        todo.completed,
        todo.priority,
        todo.category,
        todo.due_date,
      ]
    );
  }

  console.log(`Seeded ${SAMPLE_TODOS.length} sample todos.`);
}

seed()
  .catch((error) => {
    console.error('Database seed failed:', error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });

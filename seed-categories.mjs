import { drizzle } from 'drizzle-orm/mysql2';
import { categories } from './drizzle/schema.ts';

const db = drizzle(process.env.DATABASE_URL);

const initialCategories = [
  { name: 'Software', slug: 'software', description: 'Applications, plugins, and tools', icon: 'code' },
  { name: 'Digital Art', slug: 'digital-art', description: 'Illustrations, graphics, and designs', icon: 'palette' },
  { name: 'Templates', slug: 'templates', description: 'Website templates, UI kits, and themes', icon: 'layout' },
  { name: 'Courses', slug: 'courses', description: 'Educational content and tutorials', icon: 'book' },
  { name: 'eBooks', slug: 'ebooks', description: 'Digital books and publications', icon: 'book-open' },
  { name: 'Music & Audio', slug: 'music-audio', description: 'Tracks, samples, and sound effects', icon: 'music' },
  { name: 'Video', slug: 'video', description: 'Stock footage and video templates', icon: 'video' },
  { name: '3D Models', slug: '3d-models', description: '3D assets and models', icon: 'box' },
];

async function seed() {
  console.log('Seeding categories...');
  
  for (const category of initialCategories) {
    try {
      await db.insert(categories).values(category).onDuplicateKeyUpdate({ set: { name: category.name } });
      console.log(`✓ ${category.name}`);
    } catch (error) {
      console.error(`✗ ${category.name}:`, error.message);
    }
  }
  
  console.log('Done!');
  process.exit(0);
}

seed();

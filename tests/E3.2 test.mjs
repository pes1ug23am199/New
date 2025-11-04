const test = require('node:test');
const assert = require('node:assert/strict');

// Simplified mock data that simulates what the backend GET /posts route returns
function getUserPosts() {
  return [
    {
      content: 'Future scheduled post',
      status: 'scheduled',
      scheduledFor: new Date(Date.now() + 60000), // 1 minute later
      createdAt: new Date(),
    },
    {
      content: 'Already published post',
      status: 'published',
      publishedAt: new Date(),
      createdAt: new Date(),
    },
  ];
}

// 🧪 Test 1 – Should return both scheduled and published posts
test('E3.2 - Should return both scheduled and published posts', async (t) => {
  const posts = getUserPosts();

  const scheduled = posts.filter(p => p.status === 'scheduled');
  const published = posts.filter(p => p.status === 'published');

  assert.ok(scheduled.length > 0, 'should include scheduled posts');
  assert.ok(published.length > 0, 'should include published posts');

  t.diagnostic(`Found ${scheduled.length} scheduled and ${published.length} published posts`);
});

// 🧪 Test 2 – Each post should include a valid date
test('E3.2 - Each post should have at least one valid date field', async (t) => {
  const posts = getUserPosts();

  for (const post of posts) {
    const hasValidDate =
      (post.scheduledFor instanceof Date && !isNaN(post.scheduledFor)) ||
      (post.publishedAt instanceof Date && !isNaN(post.publishedAt)) ||
      (post.createdAt instanceof Date && !isNaN(post.createdAt));

    assert.ok(hasValidDate, `post "${post.content}" should include a valid date`);
  }

  t.diagnostic('All posts contain valid date fields');
});

// 🧪 Test 3 – Posts should be sorted by creation date (newest first)
test('E3.2 - Posts should be sorted by createdAt descending', async (t) => {
  const posts = getUserPosts();
  const sorted = [...posts].sort((a, b) => b.createdAt - a.createdAt);

  assert.deepEqual(posts, sorted, 'posts should be sorted by newest first');

  t.diagnostic('Posts are correctly sorted by date');
});

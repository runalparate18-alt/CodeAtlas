const { z } = require('zod');

const addRepositorySchema = z.object({
  body: z.object({
    githubUrl: z
      .string({ required_error: 'GitHub repository URL is required' })
      .trim()
      .min(1, 'GitHub repository URL is required'),
  }),
});

module.exports = { addRepositorySchema };

const { z } = require('zod');

const askQuestionSchema = z.object({
  body: z.object({
    repositoryId: z
      .string({ required_error: 'repositoryId is required' })
      .trim()
      .min(1, 'repositoryId is required'),
    question: z
      .string({ required_error: 'Question is required' })
      .trim()
      .min(2, 'Question must be at least 2 characters')
      .max(2000, 'Question cannot exceed 2000 characters'),
    chatId: z.string().trim().optional(),
  }),
});

module.exports = { askQuestionSchema };

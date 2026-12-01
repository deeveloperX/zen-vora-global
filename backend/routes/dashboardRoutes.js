const express = require('express');
const BlogPost = require('../models/BlogPost');
const FAQ = require('../models/FAQ');
const Service = require('../models/Service');
const Highlight = require('../models/Highlight');
const LegalDocument = require('../models/LegalDocument');
const { verifyAdmin } = require('../middleware/auth');

const router = express.Router();

const summaryPipeline = (titleField, statusField) => {
  const totalsGroup = {
    _id: null,
    total: { $sum: 1 },
  };

  if (statusField) {
    totalsGroup.published = {
      $sum: { $cond: [`$${statusField}`, 1, 0] },
    };
  }

  return [
    {
      $facet: {
        totals: [{ $group: totalsGroup }],
        recent: [
          { $sort: { updatedAt: -1, _id: -1 } },
          { $limit: 5 },
          { $project: { _id: 1, title: `$${titleField}`, updatedAt: 1 } },
        ],
      },
    },
  ];
};

const getTotals = (result) => result[0]?.totals[0] || { total: 0, published: 0 };
const getRecent = (result) => result[0]?.recent || [];

router.get('/summary', verifyAdmin, async (req, res) => {
  try {
    const [blogs, faqs, services, highlights, legalDocuments] = await Promise.all([
      BlogPost.aggregate(summaryPipeline('title', 'published')),
      FAQ.aggregate(summaryPipeline('question', 'isPublished')),
      Service.aggregate(summaryPipeline('title')),
      Highlight.aggregate(summaryPipeline('title')),
      LegalDocument.aggregate(summaryPipeline('title')),
    ]);

    const blogTotals = getTotals(blogs);
    const faqTotals = getTotals(faqs);
    const recentActivity = [
      ...getRecent(blogs).map((item) => ({
        ...item,
        type: 'Blog post',
        path: '/dashboard/blogs',
      })),
      ...getRecent(faqs).map((item) => ({
        ...item,
        type: 'FAQ',
        path: '/dashboard/faqs',
      })),
      ...getRecent(services).map((item) => ({
        ...item,
        type: 'Service',
        path: '/dashboard/services',
      })),
      ...getRecent(highlights).map((item) => ({
        ...item,
        type: 'Highlight',
        path: '/dashboard/highlights',
      })),
      ...getRecent(legalDocuments).map((item) => ({
        ...item,
        type: 'Legal document',
        path: '/dashboard/legal',
      })),
    ]
      .sort((a, b) => Date.parse(b.updatedAt) - Date.parse(a.updatedAt))
      .slice(0, 6);

    return res.json({
      counts: {
        blogs: {
          total: blogTotals.total,
          published: blogTotals.published,
          drafts: blogTotals.total - blogTotals.published,
        },
        faqs: {
          total: faqTotals.total,
          published: faqTotals.published,
        },
        services: { total: getTotals(services).total },
        highlights: { total: getTotals(highlights).total },
        legalDocuments: { total: getTotals(legalDocuments).total },
      },
      recentActivity,
    });
  } catch (error) {
    console.error('Failed to load dashboard summary:', error);
    return res.status(500).json({ message: 'Failed to load dashboard summary' });
  }
});

module.exports = router;

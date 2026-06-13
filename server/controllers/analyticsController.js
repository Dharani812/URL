const Url = require('../models/Url');
const Click = require('../models/Click');
const UAParser = require('ua-parser-js');

exports.getUrlAnalytics = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    // Check if the URL exists and belongs to the user
    const url = await Url.findById(id);
    if (!url) {
      return res.status(404).json({ message: 'Short URL not found' });
    }

    if (url.userId.toString() !== userId) {
      return res.status(403).json({ message: 'Not authorized to view analytics for this URL' });
    }

    // Fetch clicks for this URL
    const clicks = await Click.find({ urlId: id }).sort({ timestamp: -1 });

    const totalClicks = clicks.length;
    const lastVisited = clicks.length > 0 ? clicks[0].timestamp : null;

    // Format recent history (e.g., last 20 clicks) with parsed user-agent
    const recentHistory = clicks.slice(0, 20).map(click => {
      const parser = new UAParser(click.userAgent);
      const browser = parser.getBrowser();
      const os = parser.getOS();
      
      const browserStr = browser.name ? `${browser.name} ${browser.version || ''}` : 'Unknown Browser';
      const osStr = os.name ? `${os.name} ${os.version || ''}` : 'Unknown OS';

      return {
        _id: click._id,
        timestamp: click.timestamp,
        ip: click.ip,
        browser: browserStr,
        os: osStr,
        country: click.country || 'Unknown',
      };
    });

    // Generate daily click trend for the last 7 days
    const dailyTrend = [];
    const today = new Date();
    
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(today.getDate() - i);
      const dateString = date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      
      // Filter clicks that occurred on this specific day (local time matching)
      const count = clicks.filter(click => {
        const clickDate = new Date(click.timestamp);
        return (
          clickDate.getFullYear() === date.getFullYear() &&
          clickDate.getMonth() === date.getMonth() &&
          clickDate.getDate() === date.getDate()
        );
      }).length;

      dailyTrend.push({
        date: dateString,
        clicks: count,
      });
    }

    res.status(200).json({
      url: {
        id: url._id,
        shortCode: url.shortCode,
        originalUrl: url.originalUrl,
        alias: url.alias,
        createdAt: url.createdAt,
        expiresAt: url.expiresAt,
        clickCount: url.clickCount,
      },
      analytics: {
        totalClicks,
        lastVisited,
        dailyTrend,
        recentHistory,
      }
    });
  } catch (error) {
    console.error('Get Analytics Error:', error);
    res.status(500).json({ message: 'Server error while compiling analytics' });
  }
};

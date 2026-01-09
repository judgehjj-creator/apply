# FXG Interview Bot Setup

This is the Discord bot service for the FXG application interview system. It should be hosted separately from the main website.

## Setup Instructions

1. **Install Dependencies**
   ```bash
   npm install
   ```

2. **Environment Variables**
   Create a `.env` file with:
   ```
   DISCORD_BOT_TOKEN=your_bot_token_here
   DISCORD_GUILD_ID=your_guild_id_here
   ADMIN_ROLE_ID=your_admin_role_id_here
   PORT=3001
   BOT_API_KEY=your_secure_api_key_here
   ```

3. **Discord Bot Setup**
   - Go to [Discord Developer Portal](https://discord.com/developers/applications)
   - Create a new application
   - Go to "Bot" section and create a bot
   - Copy the bot token to your `.env` file
   - Go to "OAuth2" > "URL Generator"
   - Select scopes: `bot`, `applications.commands`
   - Select permissions: `Send Messages`, `Use Slash Commands`, `Read Message History`, `Manage Channels`, `Manage Roles`
   - Use the generated URL to invite the bot to your server

4. **Configure Guild and Role IDs**
   - Enable Developer Mode in Discord (User Settings > Advanced > Developer Mode)
   - Right-click your server name to copy Guild ID
   - Right-click your admin role to copy Role ID
   - Update `.env` with these IDs

5. **Start the Bot**
   ```bash
   npm start
   ```

## API Endpoints

The bot service exposes these endpoints for the website to call:

- `POST /send-interview-dm` - Sends interview invitation DM
- `POST /send-acceptance-dm` - Sends acceptance DM
- `POST /send-decline-dm` - Sends decline DM

Each endpoint expects:
```json
{
  "userId": "discord_user_id"
}
```

### Authentication

All endpoints require authentication via Bearer token:
```
Authorization: Bearer your_secure_api_key_here
```

Add this middleware to your Express server:

```javascript
// Authentication middleware
const authenticate = (req, res, next) => {
  const authHeader = req.headers.authorization;
  const token = authHeader && authHeader.split(' ')[1]; // Bearer TOKEN

  if (token === process.env.BOT_API_KEY) {
    next();
  } else {
    res.status(401).json({ error: 'Unauthorized' });
  }
};

// Use middleware on bot endpoints
app.post('/send-interview-dm', authenticate, async (req, res) => { ... });
app.post('/send-acceptance-dm', authenticate, async (req, res) => { ... });
app.post('/send-decline-dm', authenticate, async (req, res) => { ... });
```

## Integration with Website

Update your website's `.env` file with:
```
BOT_API_URL=https://your-bot-api-domain.com
```

The website will automatically call these endpoints when admins change application statuses.
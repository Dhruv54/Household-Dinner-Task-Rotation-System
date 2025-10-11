/**
 * Google Apps Script for Daily Task Email Notifications
 * 
 * Setup Instructions:
 * 1. Open Google Apps Script (script.google.com)
 * 2. Create a new project
 * 3. Copy this code
 * 4. Set up Script Properties:
 *    - API_URL: Your Next.js app URL (e.g., https://your-app.vercel.app)
 *    - API_KEY: Your API_SECRET_KEY from .env
 * 5. Set up a daily trigger at 10:00 AM IST
 */

function sendDailyTaskEmail() {
  try {
    // Get script properties
    const scriptProperties = PropertiesService.getScriptProperties();
    const API_URL = scriptProperties.getProperty('API_URL');
    const API_KEY = scriptProperties.getProperty('API_KEY');
    
    if (!API_URL || !API_KEY) {
      Logger.log('Error: API_URL or API_KEY not set in Script Properties');
      return;
    }
    
    // Fetch today's assignments from API
    const url = `${API_URL}/api/rotation/today?apiKey=${API_KEY}`;
    const response = UrlFetchApp.fetch(url, {
      method: 'GET',
      headers: {
        'X-API-Key': API_KEY
      },
      muteHttpExceptions: true
    });
    
    const statusCode = response.getResponseCode();
    
    if (statusCode !== 200) {
      Logger.log(`Error: API returned status ${statusCode}`);
      Logger.log(response.getContentText());
      return;
    }
    
    const data = JSON.parse(response.getContentText());
    
    if (!data.assignments || data.assignments.length === 0) {
      Logger.log('No assignments for today (Sunday or no rotation)');
      return;
    }
    
    // Send email to each user
    data.assignments.forEach(assignment => {
      sendEmailToUser(assignment);
    });
    
    Logger.log(`Successfully sent ${data.assignments.length} emails`);
    
  } catch (error) {
    Logger.log('Error in sendDailyTaskEmail: ' + error.toString());
  }
}

function sendEmailToUser(assignment) {
  try {
    const user = assignment.user;
    const task = assignment.task;
    const dish = assignment.dish;
    const dayOfWeek = assignment.dayOfWeek;
    
    const subject = `🍽️ Your Task for ${dayOfWeek}: ${task.name}`;
    
    let body = `
Hello ${user.name},

This is your daily task reminder for ${dayOfWeek}.

📋 Task: ${task.name}
📝 Description: ${task.description || 'No description provided'}
`;
    
    if (dish) {
      body += `\n🍲 Dish to Prepare: ${dish.name}\n`;
    }
    
    body += `
Good luck with your task today! 🙌

---
Household Dinner Rotation System
This is an automated message. Please do not reply.
`;
    
    // Send email
    GmailApp.sendEmail(
      user.email,
      subject,
      body,
      {
        name: 'Household Dinner Rotation',
        noReply: true
      }
    );
    
    Logger.log(`Email sent to ${user.email} for task ${task.name}`);
    
  } catch (error) {
    Logger.log(`Error sending email to ${assignment.user.email}: ${error.toString()}`);
  }
}

/**
 * Test function to verify setup
 */
function testEmailSetup() {
  Logger.log('Testing email setup...');
  
  const scriptProperties = PropertiesService.getScriptProperties();
  const API_URL = scriptProperties.getProperty('API_URL');
  const API_KEY = scriptProperties.getProperty('API_KEY');
  
  Logger.log('API_URL: ' + (API_URL ? 'Set' : 'Not set'));
  Logger.log('API_KEY: ' + (API_KEY ? 'Set' : 'Not set'));
  
  if (API_URL && API_KEY) {
    Logger.log('Configuration looks good!');
    Logger.log('Running sendDailyTaskEmail()...');
    sendDailyTaskEmail();
  } else {
    Logger.log('Please set API_URL and API_KEY in Script Properties');
  }
}

/**
 * Create a time-based trigger for daily execution at 10:00 AM IST
 */
function createDailyTrigger() {
  // Delete existing triggers
  const triggers = ScriptApp.getProjectTriggers();
  triggers.forEach(trigger => {
    if (trigger.getHandlerFunction() === 'sendDailyTaskEmail') {
      ScriptApp.deleteTrigger(trigger);
    }
  });
  
  // Create new trigger at 10:00 AM IST (4:30 AM UTC)
  ScriptApp.newTrigger('sendDailyTaskEmail')
    .timeBased()
    .atHour(10)
    .inTimezone('Asia/Kolkata')
    .everyDays(1)
    .create();
  
  Logger.log('Daily trigger created successfully at 10:00 AM IST');
}


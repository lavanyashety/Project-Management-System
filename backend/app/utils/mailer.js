const nodemailer = require("nodemailer");

const transporter = nodemailer.createTransport({
  service: "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  secure: true,
  requireTLS: true,
  tls: {
    rejectUnauthorized: false
  }
});

// Verify email connection
const verifyEmailConnection = async () => {
  try {
    await transporter.verify();
    console.log("✅ Email transporter verified successfully");
  } catch (err) {
    console.error("Email transporter verification failed:", err.message);
    console.log("Check your EMAIL_USER and EMAIL_PASS in .env file");
  }
};

// Call verification on module load
verifyEmailConnection();

const sendMail = async (to, subject, text) => {
  try {
    const result = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject,
      text,
    });
    console.log("Mail sent to:", to, "Message ID:", result.messageId);
  } catch (err) {
    console.error(" Mail error:", err.message, err);
  }
};

// Send task assignment/update email
const sendTaskMail = async (to, task) => {
  try {
    const htmlContent = `
      <h2>Task Notification</h2>
      <p>You have a new task assigned:</p>
      <ul>
        <li><strong>Title:</strong> ${task.title}</li>
        <li><strong>Description:</strong> ${task.description || 'No description'}</li>
        <li><strong>Priority:</strong> ${task.priority}</li>
        <li><strong>Status:</strong> ${task.status}</li>
        <li><strong>Deadline:</strong> ${task.deadline ? new Date(task.deadline).toDateString() : 'No deadline'}</li>
      </ul>
      <p>Please log in to the system to view more details.</p>
    `;

    const result = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject: `New Task: ${task.title}`,
      html: htmlContent,
      text: `Task: ${task.title}\nDescription: ${task.description || 'No description'}\nPriority: ${task.priority}\nDeadline: ${task.deadline ? new Date(task.deadline).toDateString() : 'No deadline'}`,
    });
    console.log("Task mail sent to:", to, "Message ID:", result.messageId);
  } catch (err) {
    console.error("Task mail error:", err.message, err);
  }
};

// Send daily digest email with all assigned tasks
const sendDailyTaskDigest = async (to, memberName, tasks) => {
  try {
    let tasksList = tasks
      .map(
        (task) => `
      <tr>
        <td style="padding: 10px; border: 1px solid #ddd;">${task.title}</td>
        <td style="padding: 10px; border: 1px solid #ddd;">${task.priority}</td>
        <td style="padding: 10px; border: 1px solid #ddd;">${task.status}</td>
        <td style="padding: 10px; border: 1px solid #ddd;">${
          task.deadline ? new Date(task.deadline).toDateString() : 'No deadline'
        }</td>
      </tr>
    `
      )
      .join('');

    if (!tasksList || tasksList.trim() === '') {
      tasksList = '<tr><td colspan="4" style="padding: 10px; border: 1px solid #ddd; text-align: center;">No tasks assigned</td></tr>';
    }

    const htmlContent = `
      <h2>Good Morning, ${memberName}!</h2>
      <p>Here's your daily task digest:</p>
      <table style="width: 100%; border-collapse: collapse; margin: 20px 0;">
        <thead style="background-color: #f2f2f2;">
          <tr>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Task Title</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Priority</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Status</th>
            <th style="padding: 10px; border: 1px solid #ddd; text-align: left;">Deadline</th>
          </tr>
        </thead>
        <tbody>
          ${tasksList}
        </tbody>
      </table>
      <p>Log in to the system to manage your tasks.</p>
    `;

    const result = await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to,
      subject: `Daily Task Digest - ${new Date().toDateString()}`,
      html: htmlContent,
      text: `Daily Task Digest\n\n${tasks.map((t) => `- ${t.title} (${t.priority}) - ${t.status}`).join('\n') || 'No tasks assigned'}`,
    });
    console.log(" Daily digest sent to:", to, "Message ID:", result.messageId);
  } catch (err) {
    console.error(" Daily digest mail error:", err.message, err);
  }
};

module.exports = sendTaskMail;
module.exports.sendMail = sendMail;
module.exports.sendDailyTaskDigest = sendDailyTaskDigest;
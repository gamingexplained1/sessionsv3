const cooldowns = new Map();

module.exports = {
  customID: "sessionsRole:button",

  async execute(interaction) {
    const roleId = process.env.NOTIFICATION_ROLE_ID;
    if (!roleId) {
      return interaction.reply({
        content: "Notification role is not configured.",
        ephemeral: true,
      });
    }

    const userId = interaction.user.id;
    const now = Date.now();
    const cooldownTime = 5000;

    if (cooldowns.has(userId)) {
      const expiresAt = cooldowns.get(userId);
      if (now < expiresAt) {
        const relative = `<t:${Math.floor(expiresAt / 1000)}:R>`;
        return interaction.reply({
          content: `You are on **cooldown**, please try again ${relative}.`,
          ephemeral: true,
        });
      }
    }

    cooldowns.set(userId, now + cooldownTime);
    setTimeout(() => cooldowns.delete(userId), cooldownTime);

    const role = await interaction.guild.roles.fetch(roleId);
    if (!role) {
      return interaction.reply({
        content: "**Sessions role** not found!",
        ephemeral: true,
      });
    }

    const member = interaction.member;
    const username = member.user.username;

    try {
      if (member.roles.cache.has(roleId)) {
        await member.roles.remove(role);
        await interaction.reply({
          content: `**@${username}**, you will no longer be notified for sessions.`,
          ephemeral: true,
        });
      } else {
        await member.roles.add(role);
        await interaction.reply({
          content: `**@${username}**, you will now be notified for sessions.`,
          ephemeral: true,
        });
      }
    } catch (error) {
      console.error("[sessionsRole] role toggle error:", error);
      await interaction.reply({
        content:
          "I couldn't update your role. Check bot permissions and role hierarchy.",
        ephemeral: true,
      });
    }
  },
};
const sendOtpEmail = async (to, otp) => {
  const url = process.env.OTP_MAILER_URL;
  const token = process.env.OTP_MAILER_TOKEN;

  if (!url || !token) {
    throw new Error("OTP mailer URL or token is missing.");
  }

  try {
    const response = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, to, otp }),
    });

    const result = await response.json().catch(() => null);

    if (!response.ok || result?.ok !== true) {
      throw new Error(result?.error || `Mailer request failed (${response.status}).`);
    }

    console.log("OTP email sent successfully.");
  } catch (error) {
    console.error("OTP email request failed:", error.message);
    throw new Error("Could not send OTP email.");
  }
};

module.exports = { sendOtpEmail };
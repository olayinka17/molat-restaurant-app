import axios from "axios";

import { showAlert } from "./alert";

export const signup = async (
  firstName,
  lastName,
  email,
  password,
  confirmedPassword
) => {
  try {
    const res = await axios({
      method: "POST",
      url: "http://127.0.0.1:3426/v1/users/signup",
      data: {
        firstName,
        lastName,
        email,
        password,
        confirmedPassword,
      },
    });
    if (res.data.status === "success") {
      showAlert("success", "signup successful. Welcome onboard");
      window.setTimeout(() => {
        location.assign("/");
      }, 1500);
    }
  } catch (err) {
    showAlert("error", err.response.data.message);
  }
};

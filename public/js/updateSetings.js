import axios from "axios";
import { showAlert } from "./alert";

export const updateSettings = async (data, type) => {
  try {
    const url =
      type === "password"
        ? "http://127.0.0.1:3426/v1/users/updateMyPassword"
        : "http://127.0.0.1:3426/v1/users/updateMe";
    const res = await axios({
      method: "PATCH",
      url,
      data,
    });
    if (res.data.status === "success") {
      showAlert("success", `${type.toUpperCase()} updated succefully!`);
      window.setTimeout(() => {
        location.assign("/me");
      }, 1500);
    }
  } catch (err) {
    // console.log(err.response.data);
    showAlert("error", err.response.data.message);
  }
};
// export const updateMyPassword = async (
//   currentPassword,
//   password,
//   confirmedPassword
// ) => {
//   try {
//     const res = await axios({
//       method: "PATCH",
//       url: ,
//       data: {
//         currentPassword,
//         password,
//         confirmedPassword,
//       },
//     });
//     if (res.data.status === "success") {
//       showAlert("success", "Password updated succefully!");
//       window.setTimeout(() => {
//         location.assign("/me");
//       }, 1500);
//     }
//   } catch (err) {
//     showAlert("error", err.response.data.message);
//   }
// };

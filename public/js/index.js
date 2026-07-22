import "@babel/polyfill";
import { displayMap } from "./googleMap";
import { login, logOut } from "./login";
import { updateSettings } from "./updateSetings";
import { signup } from "./signup";

// DOM
const googleMap = document.getElementById("map");
const loginForm = document.querySelector(".form__login");
const logOUtBtn = document.querySelector(".nav__el--logout");
const updateForm = document.querySelector(".form-user-data");
const passswordForm = document.querySelector(".form-user-password");
const signupForm = document.querySelector(".form__signup");

// delegation
if (googleMap) {
  const locations = JSON.parse(googleMap.dataset.location);
  displayMap(locations);
}

if (loginForm) {
  loginForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    login(email, password);
  });
}

if (logOUtBtn) logOUtBtn.addEventListener("click", logOut);
if (updateForm) {
  updateForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const form = new FormData();
    form.append("firstName", document.getElementById("first-name").value);
    form.append("lastName", document.getElementById("last-name").value);
    form.append("email", document.getElementById("email").value);
    form.append("photo", document.getElementById("photo").files[0]);
    updateSettings(form, "data");
  });
}

if (passswordForm) {
  passswordForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const currentPassword = document.getElementById("current-password").value;
    const password = document.getElementById("new-password").value;
    const confirmedPassword =
      document.getElementById("confirmed-password").value;
    updateSettings(
      { currentPassword, password, confirmedPassword },
      "password"
    );
  });
}

if (signupForm) {
  signupForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const firstName = document.getElementById("firstName").value;
    const lastName = document.getElementById("lastName").value;
    const email = document.getElementById("email").value;
    const password = document.getElementById("password").value;
    const confirmedPassword =
      document.getElementById("confirmedPassword").value;
    signup(firstName, lastName, email, password, confirmedPassword);
  });
}

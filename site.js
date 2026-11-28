const menuButton = document.querySelector(".menu-toggle");
const navigation = document.querySelector("#navigation");

function closeMenu() {
  menuButton.setAttribute("aria-expanded", "false");
}

menuButton.addEventListener("click", () => {
  const isOpen = menuButton.getAttribute("aria-expanded") === "true";
  menuButton.setAttribute("aria-expanded", String(!isOpen));
});

navigation.addEventListener("click", (event) => {
  if (event.target.closest("a")) closeMenu();
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
    closeMenu();
    menuButton.focus();
  }
});

window.matchMedia("(min-width: 761px)").addEventListener("change", closeMenu);

const roomBooking = document.querySelector("#booking-by-room");
const dateBooking = document.querySelector("#booking-by-date");
const bookingNext = document.querySelector("#booking-next");
const bookingTitle = document.querySelector("#booking-next-title");
const bookingSelection = document.querySelector("#booking-selection");
const completeBooking = document.querySelector("#booking-complete");
const roomField = document.querySelector("#booking-room-field");
const dateFields = document.querySelector("#booking-date-fields");
const bookingRoom = roomBooking.elements.namedItem("room");
const nextRoom = completeBooking.elements.namedItem("room");
const dateFormat = new Intl.DateTimeFormat("ja-JP", { dateStyle: "long", timeZone: "UTC" });
let selectedRoom = "";
let selectedDates;

nextRoom.replaceChildren(...Array.from(bookingRoom.options, (option) => option.cloneNode(true)));

function nextDay(date) {
  const day = new Date(date + "T00:00:00Z");
  day.setUTCDate(day.getUTCDate() + 1);
  return day.toISOString().slice(0, 10);
}

function setupStayDates(form) {
  const arrival = form.elements.namedItem("arrival");
  const departure = form.elements.namedItem("departure");

  function updateMinimums() {
    const now = new Date();
    const today = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map((part) => String(part).padStart(2, "0"))
      .join("-");
    arrival.min = today;
    departure.min = nextDay(arrival.validity.valid && arrival.value >= today ? arrival.value : today);
  }

  arrival.addEventListener("input", updateMinimums);
  form.addEventListener("focusin", updateMinimums);
  updateMinimums();

  return () => ({ arrival: arrival.value, departure: departure.value });
}

const readDatesFirst = setupStayDates(dateBooking);
const readDatesLast = setupStayDates(completeBooking);

function describeDates({ arrival, departure }) {
  const checkIn = dateFormat.format(new Date(arrival + "T00:00:00Z"));
  const checkOut = dateFormat.format(new Date(departure + "T00:00:00Z"));
  return checkIn + " ～ " + checkOut;
}

function showBookingStep(startedWithRoom) {
  completeBooking.hidden = false;
  roomField.hidden = nextRoom.disabled = startedWithRoom;
  dateFields.hidden = !startedWithRoom;
  for (const field of dateFields.querySelectorAll("input")) {
    field.disabled = !startedWithRoom;
  }
  bookingTitle.textContent = startedWithRoom ? "宿泊日を選択" : "部屋タイプを選択";
  bookingSelection.textContent = startedWithRoom ? selectedRoom : describeDates(selectedDates);
  bookingNext.hidden = false;
  bookingTitle.focus();
}

roomBooking.addEventListener("submit", (event) => {
  event.preventDefault();
  selectedRoom = bookingRoom.selectedOptions[0].textContent;
  showBookingStep(true);
});

dateBooking.addEventListener("submit", (event) => {
  event.preventDefault();
  selectedDates = readDatesFirst();
  showBookingStep(false);
});

completeBooking.addEventListener("submit", (event) => {
  event.preventDefault();
  const room = nextRoom.disabled ? selectedRoom : nextRoom.selectedOptions[0].textContent;
  const dates = nextRoom.disabled ? readDatesLast() : selectedDates;
  bookingTitle.textContent = "予約内容の確認（デモ）";
  bookingSelection.textContent = room + " ／ " + describeDates(dates);
  completeBooking.hidden = true;
  bookingTitle.focus();
});

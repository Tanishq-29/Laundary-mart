emailjs.init("YhI0au90Wj7NNciWe");
const itemsContent = document.querySelector(".items_content");
const cartItems = document.querySelector(".cart_items");
const emptyCart = document.querySelector(".empty_cart");
const line1 = document.querySelector(".line-1");
const line2 = document.querySelector(".line-2");
const totalAmount = document.querySelector(".amount_in_dollars");

/*
* An object is used here to keep the track of the services there number of items and the amount it costs whenever a service is added.
* This way we can store a clean record which will help in the smooth rendering of the cart using the renderCart() function
*/
const cart = {};

//This adds or removes a service into or from the cart system whenever a service is added or removed completely.
//If a service is reduced to zero this function removes it form the keys of the object. 
//This means that service is no longer available in the cart.
function updateCart(value, serviceControls) {
    const serviceRow = serviceControls.closest(".service_row");
    const serviceName = serviceRow.dataset.name;
    const servicePrice = Number(serviceRow.dataset.price);
    if (value === 0) {
        delete cart[serviceName];
    }
    else {
        cart[serviceName] = {
            quantity: value,
            price: servicePrice
        };
    }

    renderCart();

}

/*This makes updating of the cart easier.
* Instead of finding a service to update the amount of it being selected this function just rerenders the whole cart altogther.
* Whenver the cart is to be updated/ there is a change in a service this function is triggered and it rerenders the whole updated cart.
*/
function renderCart() {
    cartItems.innerHTML = "";

    const services = Object.keys(cart);

    if (services.length === 0) {
        emptyCart.classList.remove("hidden");
        line1.classList.remove("hidden");
        line2.classList.remove("hidden");

        totalAmount.textContent = "$ 0";

        return;
    }

    emptyCart.classList.add("hidden");
    line1.classList.add("hidden");
    line2.classList.add("hidden");

    let total = 0;

    services.forEach((serviceName, index) => {
        const item = cart[serviceName];
        const rowTotal = item.quantity * item.price;
        total += rowTotal;
        cartItems.innerHTML += `
          <div class="cart_row">

                <span class="serial_num">
                    ${index + 1}
                </span>

                <span class="cart_service_name">
                    ${serviceName} x ${item.quantity}
                </span>

                <span class="cart_service_price">
                    $${rowTotal.toFixed(2)}
                </span>

            </div>

        `;
    });

    totalAmount.textContent = `$ ${total.toFixed(2)}`;
}

const addBtn = document.querySelectorAll(".add_btn");

// This function is for the buttons used to add services the first time in the cart.
addBtn.forEach((button) => {
    button.addEventListener("click", () => {
        const serviceControls = button.parentElement;
        const quantityBox = serviceControls.querySelector(".quantity_box");
        button.classList.add("hidden");
        quantityBox.classList.remove("hidden");
        updateCart(1, serviceControls);
    });
});


//This button helps to increase the quantity of the number of services of a kind
const plusButtons = document.querySelectorAll(".plus_btn");
plusButtons.forEach((plus_btn) => {
    plus_btn.addEventListener("click", () => {
        const quantity_box = plus_btn.parentElement;
        const input = quantity_box.querySelector(".quantity_input");
        let value = Number(input.value);
        value++;
        input.value = value;
        updateCart(value, plus_btn);
    });
});


//This button helps to decrease the quantity of the number of services of a kind
const minusButtons = document.querySelectorAll(".minus_btn");
minusButtons.forEach((minus_btn) => {
    minus_btn.addEventListener("click", () => {
        const quantity_box = minus_btn.parentElement;
        const input = quantity_box.querySelector(".quantity_input");
        let value = Number(input.value);
        value--;
        input.value = value;
        updateCart(value, minus_btn);
        if (value === 0) {
            input.value = 1;
            const serviceControls = quantity_box.parentElement;
            serviceControls.querySelector(".add_btn").classList.remove("hidden");
            quantity_box.classList.add("hidden");
        }
    });
});

const quantInputs = document.querySelectorAll(".quantity_input");



//This helps to enter the amount of quantity of a service directly as per the client choice.
quantInputs.forEach((input) => {
    input.addEventListener("input", () => {
        //In case user makes the input box empty or 0 then the amount of that service is zero again.
        let value = Number(input.value);
        if (input.value === "" || value === 0) {
            input.value = 1;
            const quantity_box = input.parentElement;
            const serviceControls = quantity_box.parentElement;
            serviceControls.querySelector(".add_btn").classList.remove("hidden");
            quantity_box.classList.add("hidden");
        }
        updateCart(value, input);
    });

});


//checks if email area is empty or not along with the presence of the "@" symbol
function checkEmail(emailInput) {
    if (!emailInput.value.includes("@") || emailInput.value.trim() === "") {
        return false;
    }
    return true;
}
//Checks if the name area is empty or not
function checkName(nameInput) {
    if (nameInput.value.trim() === "") {
        return false;
    }
    return true;
}
//checks if the phone number is of length 10
function checkPhone(phoneInput) {
    if (phoneInput.value.length !== 10) {
        return false;
    }
    return true;
}


const form = document.querySelector(".booking_form");
form.addEventListener("submit", (e) => {
    //Initially preventing the default behaviour of the submit button for properly completing the validation
    e.preventDefault();
    const successMsg = document.querySelector(".successful");
    const nameInput = document.querySelector("#name");
    const emailInput = document.querySelector("#email");
    const phoneInput = document.querySelector("#phone");

    //removing earlier errors to revalidate the new errors(if any) and remove error from the corrected areas
    document
        .querySelectorAll(".error")
        .forEach((error) => {

            error.classList.add("hidden");

        });

    let valid = true;
    if (!checkName(nameInput)) {
        nameInput.classList.add("input_error");
        nameInput.nextElementSibling.classList.remove("hidden");
        valid = false;
    }

    if (!checkEmail(emailInput)) {
        emailInput.classList.add("input_error");
        emailInput.nextElementSibling.classList.remove("hidden");
        false;
    }

    if (!checkPhone(phoneInput)) {
        phoneInput.classList.add("input_error");
        phoneInput.nextElementSibling.classList.remove("hidden");
        valid = false;
    }

    //if the details are filled and submitted but no service is added then an alert is popped and email verification is restricted. 
    else if (totalAmount.textContent === "$ 0") {
        alert("Please add atleast one service");
        return;
    }

    if (valid) {
        emailjs.send(
            "Projects",
            "template_wvr97zx",
            {
                name: nameInput.value,
                phone: phoneInput.value,
                total: totalAmount.textContent,
                email: emailInput.value
            }
        )
            .then(() => {
                successMsg.classList.remove("hidden");
                form.reset();
                setTimeout(() => {
                    successMsg.classList.add("hidden");
                }, 2000);
            })
            .catch((error) => {
                alert("An unexpected error occurred!");
            });
    }

});

const creds = document.querySelector(".credentials");
creds.addEventListener("submit", (e) => {
    //Initially preventing the default behaviour of the submit button for properly completing the validation
    e.preventDefault();
    const successMsg = document.querySelector(".subscription_successful");
    const nameInput = document.querySelector(".news_name");
    const emailInput = document.querySelector(".news_email");

    //removing earlier errors to revalidate the new errors(if any) and remove error from the corrected areas
    document
        .querySelectorAll(".error")
        .forEach((error) => {

            error.classList.add("hidden");

        });

    let valid = true;
    if (!checkName(nameInput)) {
        nameInput.classList.add("input_error");
        nameInput.nextElementSibling.classList.remove("hidden");
        valid = false;
    }

    if (!checkEmail(emailInput)) {
        emailInput.classList.add("input_error");
        emailInput.nextElementSibling.classList.remove("hidden");
        valid = false;
    }

    if (valid) {
        emailjs.send(
            "Projects",
            "template_2y6oet7",
            {
                name: nameInput.value,
                email: emailInput.value
            }
        )
            .then(() => {
                successMsg.classList.remove("hidden");
                creds.reset();
                setTimeout(() => {
                    successMsg.classList.add("hidden");
                }, 2000);
            })
            .catch((error) => {
                alert("An unexpected error occurred")
            });
    }


});








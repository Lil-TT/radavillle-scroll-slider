gsap.registerPlugin(SplitText);

const slideData = [
    { title: "Wind Stance", image: "/slider_img_1.png" },
    { title: "Calm Focus", image: "/slider_img_2.png" },
    { title: "Red Profile", image: "/slider_img_3.png" },
    { title: "Warm Casual", image: "/slider_img_4.png" },
    { title: "Soft Gaze", image: "/slider_img_5.png" },
];

const container = document.querySelector(".container");
const slider = document.querySelector(".slider");

let frontSlideIndex = 0;
let isSliderAnimating = false;

function initializeSlider() {
    slideData.forEach((data, index) => {
        const slide = document.createElement("div");
        slide.className = "slide";
        slide.innerHTML = `
      <img src="${data.image}" alt="${data.title}" class="slide-image" />
      <h1 class="slide-title">${data.title}</h1>
    `;
        slider.appendChild(slide);
    });

    let slides = document.querySelectorAll(".slide");

    slides.forEach((slide) => {
        const title = slide.querySelector(".slide-title");
        new SplitText(title, {
            type: "words",
            mask: "words",
        });
    });

    slides.forEach((slide, i) => {
        gsap.set(slide, {
            y: -15 + 15 * i + "%",
            z: 15 * i,
            opacity: 1,
        });
    });
}

document.addEventListener("DOMContentLoaded", function () {
    initializeSlider();
})

let wheelAccumulator = 0;
const wheelThreshold = 100;
let isWheelActive = false;

container.addEventListener(
    "wheel",
    function (e) {
        e.preventDefault();

        if (isSliderAnimating || isWheelActive) return;

        wheelAccumulator += Math.abs(e.deltaY);

        if (wheelAccumulator >= wheelThreshold) {
            isWheelActive = true;
            wheelAccumulator = 0;

            const direction = e.deltaY > 0 ? "down" : "up";
            handleSlideChange(direction);

            setTimeout(() => {
                isWheelActive = false;
            }, 1200);
        }
    },
    { passive: false }
);

let touchStartY = 0;
let touchStartX = 0;
let isTouchActive = false;
const touchThreshold = 50;

container.addEventListener(
    "touchstart",
    function (e) {
        if (isSliderAnimating || isTouchActive) return;
        touchStartY = e.touches[0].clientY;
        touchStartX = e.touches[0].clientX;
    },
    { passive: true }
);

container.addEventListener(
    "touchend",
    function (e) {
        if (isSliderAnimating || isTouchActive) return;

        const touchEndY = e.changedTouches[0].clientY;
        const touchEndX = e.changedTouches[0].clientX;
        const deltaY = touchStartY - touchEndY;
        const deltaX = Math.abs(touchStartX - touchEndX);

        if (Math.abs(deltaY) > deltaX && Math.abs(deltaY) > touchThreshold) {
            isTouchActive = true;

            const direction = deltaY > 0 ? "down" : "up";
            handleSlideChange(direction);

            setTimeout(() => {
                isTouchActive = false;
            }, 1200);
        }
    },
    { passive: true }
);

function handleSlideChange(direction = "down") {
    if (isSliderAnimating) return;
    isSliderAnimating = true;

    if (direction === "down") {
        handleScrollDown();
    } else {
        handleScrollUp();
    }
}

function handleScrollDown() {
    let slides = document.querySelectorAll(".slide");
    let firstSlide = slides[0];

    frontSlideIndex = (frontSlideIndex + 1) % slideData.length;

    let newBackIndex = (frontSlideIndex + 4) % slideData.length;
    let nextSlideData = slideData[newBackIndex];

    let newSlide = document.createElement("div");
    newSlide.className = "slide";
    newSlide.innerHTML = `
    <img src="${nextSlideData.image}" alt="${nextSlideData.title}" class="slide-image" />
    <h1 class="slide-title">${nextSlideData.title}</h1>
  `;

    let newTitle = newSlide.querySelector(".slide-title");
    let newSplit = new SplitText(newTitle, {
        type: "words",
        mask: "words",
    });

    gsap.set(newSplit.words, {
        yPercent: 100,
    });

    slider.appendChild(newSlide);

    gsap.set(newSlide, {
        y: -15 + 15 * 5 + "%",
        z: 15 * 5,
        opacity: 0,
    });

    let allSlides = document.querySelectorAll(".slide");

    allSlides.forEach((slide, i) => {
        let targetPosition = i - 1;

        gsap.to(slide, {
            y: -15 + 15 * targetPosition + "%",
            z: 15 * targetPosition,
            opacity: targetPosition < 0 ? 0 : 1,
            duration: 1,
            ease: "power3.InOut",
            onComplete: () => {
                if (i === 0) {
                    firstSlide.remove();
                    isSliderAnimating = false;
                }
            },
        });
    });

    gsap.to(newSplit.words, {
        yPercent: 0,
        duration: 0.75,
        ease: "power4.out",
        stagger: 0.15,
        delay: 0.5,
    })
}
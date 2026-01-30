$(".counter").each(function () {
  var $this = $(this),
    countTo = $this.attr("data-count");

  $({ countNum: 0 }).animate(
    {
      countNum: countTo,
    },
    {
      duration: 2000,
      easing: "swing",
      step: function () {
        $this.text(Math.floor(this.countNum));
      },
      complete: function () {
        if (countTo >= 1000) {
          $this.text("1K");
        } else {
          $this.text(countTo + "+");
        }
      },
    }
  );
});
$(document).ready(function () {
  const $el = $("#typing-text");

  // HTML me likha text read karo
  const text = $.trim($el.text());

  // clear initially
  $el.text("");

  let charIndex = 0;
  let isDeleting = false;

  const typingSpeed = 50;
  const deletingSpeed = 30;
  const pauseAfterTyping = 1500;

  function typeLoop() {
    if (!isDeleting) {
      $el.text(text.substring(0, charIndex + 1));
      charIndex++;

      if (charIndex === text.length) {
        setTimeout(function () {
          isDeleting = true;
        }, pauseAfterTyping);
      }
    } else {
      $el.text(text.substring(0, charIndex - 1));
      charIndex--;

      if (charIndex === 0) {
        isDeleting = false;
      }
    }

    setTimeout(typeLoop, isDeleting ? deletingSpeed : typingSpeed);
  }

  typeLoop();
});
$(document).ready(function () {
  // ensure first tab active on load
  $(".industry-tabs .nav-link:first").addClass("active");
  $(".tab-pane:first").addClass("show active");

  // smooth fade on tab change
  $('a[data-bs-toggle="tab"]').on("shown.bs.tab", function () {
    $(".tab-pane.active").hide().fadeIn(400);
  });
});

$(document).ready(function () {
  // Show More / Less toggle
  $(".show-more-btn").on("click", function () {
    const $tab = $(this).closest(".tab-pane");
    const $extraItems = $tab.find(".more-item");

    if ($extraItems.is(":visible")) {
      $extraItems.slideUp();
      $(this).text("Show More");
    } else {
      $extraItems.slideDown();
      $(this).text("Show Less");
    }
  });

  // Tab change par reset
  $('a[data-bs-toggle="tab"]').on("shown.bs.tab", function () {
    $(".more-item").hide();
    $(".show-more-btn").text("Show More");
  });
});

var slider = $(".hire-slider").owlCarousel({
  items: 1,
  loop: false,
  autoplay: false,
  dots: true,
  nav: false,
  smartSpeed: 600,
});

// CLICK BUTTON → MOVE SLIDE
$(".step-btn").on("click", function () {
  let index = $(this).data("slide");

  slider.trigger("to.owl.carousel", [index, 500]);

  $(".step-btn").removeClass("active");
  $(this).addClass("active");
});

// SLIDE CHANGE → ACTIVATE BUTTON
slider.on("changed.owl.carousel", function (event) {
  let index = event.item.index;

  $(".step-btn").removeClass("active");
  $('.step-btn[data-slide="' + index + '"]').addClass("active");
});

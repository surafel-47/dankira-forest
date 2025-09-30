$(document).ready(function () {
  const livesDisplay = $("#livesDisplay");
  const scoreDisplay = $("#scoreDisplay");

  let fireVolume = 0.1;
  let beeVolume = 0.01;
  let bgVolume = 0.5;
  let hitVolume = 0.9;

  let isFiring = false;
  let score = 0;
  let gameOver = false;
  let livesCounter = 10;

  updateLivesDisplay(); //display lives first
  updateScoreDisplay();
  var highestScore = localStorage.getItem("highestScore") || 0; // Fetch highest score from local storage
  $(".highestScore").text("Highest Score: " + highestScore); // Display highest score

  let isDragging = false;

  var $joystick = $("#joystick");
  var $container = $("#joystick-container");
  var $xValue = $("#x-value");
  var $yValue = $("#y-value");
  var $arrowMarker = $(".arrowMarker");
  var $shootableContainer = $(".shootablePlayAreaContainer");

  var containerOffset = $container.offset();
  var containerWidth = $container.width();
  var containerHeight = $container.height();
  var joystickWidth = $joystick.width();
  var joystickHeight = $joystick.height();
  var shootableWidth = $shootableContainer.width();
  var shootableHeight = $shootableContainer.height();
  var sensitivity = 0.1; // Adjust this value to control sensitivity (delay)

  var targetX = 0;
  var targetY = 0;
  var currentX = 0;
  var currentY = 0;
  var normalizedX = 0;
  var normalizedY = 0;

  var dragging = false;

  $joystick.on("mousedown touchstart", function (e) {
    containerOffset = $container.offset(); // Recalculate offset
    dragging = true;
    e.preventDefault();
  });

  $(document).on("mousemove touchmove", function (e) {
    if (!dragging) return;

    var pageX = e.pageX || e.originalEvent.touches[0].pageX;
    var pageY = e.pageY || e.originalEvent.touches[0].pageY;

    var relX = pageX - containerOffset.left - containerWidth / 2;
    var relY = pageY - containerOffset.top - containerHeight / 2;

    var maxDistanceX = (containerWidth - joystickWidth) / 2;
    var maxDistanceY = (containerHeight - joystickHeight) / 2;

    targetX = Math.max(-maxDistanceX, Math.min(maxDistanceX, relX));
    targetY = Math.max(-maxDistanceY, Math.min(maxDistanceY, relY));
  });

  $(document).on("mouseup touchend", function () {
    if (!dragging) return;
    dragging = false;

    // Smoothly return joystick to the center
    targetX = 0;
    targetY = 0;
  });

  function updateJoystick() {
    // Interpolate the joystick position
    currentX += (targetX - currentX) * sensitivity;
    currentY += (targetY - currentY) * sensitivity;

    $joystick.css({
      left: 50 + (currentX / (containerWidth / 2)) * 50 + "%",
      top: 50 + (currentY / (containerHeight / 2)) * 50 + "%",
    });

    // Normalize x and y values
    normalizedX = currentX / ((containerWidth - joystickWidth) / 2);
    normalizedY = -currentY / ((containerHeight - joystickHeight) / 2);

    $xValue.text(normalizedX.toFixed(2));
    $yValue.text(normalizedY.toFixed(2));

    // Update the arrow marker position within the shootable play area container
    var arrowX = ((normalizedX + 1) / 2) * shootableWidth;
    var arrowY = shootableHeight - ((normalizedY + 1) / 2) * shootableHeight;

    // console.log("Arrwo Y:"+arrowY);

    $arrowMarker.css({
      left: arrowX,
      top: arrowY,
    });

    requestAnimationFrame(updateJoystick);
  }

  updateJoystick();

  let translateZ1 = -1; // Adjust this value to control the depth of layer1
  let scale1 = 2.3; // Adjust this value to control the scale of layer1
  let translateZ2 = -5;
  let scale2 = 2;
  let translateZ3 = -4;
  let scale3 = 2;

  function updateParallax() {
    // Calculate the parallax offsets
    let offsetX1 = normalizedX * 50;
    let offsetY1 = normalizedY * 50;
    let offsetX2 = normalizedX * 80;
    let offsetY2 = normalizedY * 80;
    let offsetX3 = normalizedX * 10;
    let offsetY3 = normalizedY * 10;

    // Define translateZ and scale variables for each layer

    // Update the positions of the layers
    $("#layer1").css(
      "transform",
      `translate(${offsetX1}px, ${offsetY1}px) translateZ(${translateZ1}px) scale(${scale1})`
    );
    $("#layer2").css(
      "transform",
      `translate(${offsetX2}px, ${offsetY2}px) translateZ(${translateZ2}px) scale(${scale2})`
    );
    $("#layer3").css(
      "transform",
      `translate(${offsetX3}px, ${offsetY3}px) translateZ(${translateZ3}px) scale(${scale3})`
    );
  }

  setInterval(updateParallax, 10);

  const Bgaudio = new Audio("./assets/audio/bgMusic.mp3");
  Bgaudio.loop = true; // Optional: loop the audio
  Bgaudio.volume = bgVolume;

  let isMuted = false;

  function toggleMute() {
    isMuted = !isMuted; // Toggle the mute state

    if (isMuted) {
      fireVolume = 0;
      beeVolume = 0;
      bgVolume = 0;
      hitVolume = 0;
      Bgaudio.pause();
    } else {
      fireVolume = 0.1;
      beeVolume = 0.01;
      bgVolume = 0.5;
      hitVolume = 0.9;
      Bgaudio.play();
    }
  }

  // Event listener for "M" key press
  $(document).on("keydown", function (e) {
    if (e.key === "m" || e.key === "M") {
      toggleMute();
    }
  });

  $(document).on("keydown", function (e) {
    if (e.key === "r" || e.key === "R") {
      location.reload(); // Reload the page
    }
  });

  $(document).on("click", function (e) {
    if (e.button === 0 && !isFiring) {
      // e.button === 0 checks for left click
      isFiring = true;
      fire();
    }
  });

  function fire() {
    const bullet = $('<div class="bullet"></div>');
    $(".playAreaContainer").append(bullet);

    // Get the position of the marker
    const markerOffset = $(".arrowMarker").offset();
    const containerOffset = $(".playAreaContainer").offset();

    const markerWidth = $(".arrowMarker").outerWidth();
    const markerHeight = $(".arrowMarker").outerHeight();

    // Calculate the center of the .arrowMarker div
    const markerX = markerOffset.left - containerOffset.left + markerWidth / 2;
    const markerY = markerOffset.top - containerOffset.top + markerHeight / 2;

    const startX = $(".playAreaContainer").width() / 2;
    const startY = $(".playAreaContainer").height();
    let bulletSize = 30;

    const fireAudio = new Audio("./assets/audio/fire.mp3");
    fireAudio.volume = fireVolume;
    fireAudio.play();

    bullet.css({
      left: startX + "px",
      top: startY + "px",
      width: bulletSize,
      height: bulletSize,
      position: "absolute",
      borderRadius: "50%",
    });

    const bulletSpeed = 700;

    bullet.animate(
      {
        left: markerX + "px",
        top: markerY + "px",
      },
      {
        duration: bulletSpeed,
        step: function (now, fx) {
          const progress = fx.pos;
          const newSize = Math.max(5, bulletSize * (1 - progress)); // Calculate reduced size based on progress

          // Update bullet size while maintaining circular shape
          bullet.css({
            width: newSize + "px",
            height: newSize + "px",
            borderRadius: newSize / 2 + "px", // Adjust border radius to maintain circular shape
          });
        },
        complete: function () {
          bullet.remove();

          let obstacleHit = false; // Flag to track if any obstacle was hit
          $(".obstacleContainer").each(function () {
            const obstacle = $(this);
            const obstacleOffset = obstacle.offset();
            const obstacleWidth = obstacle.width();
            const obstacleHeight = obstacle.height();

            // Check if bullet is within obstacle bounds
            if (
              markerX > obstacleOffset.left &&
              markerX < obstacleOffset.left + obstacleWidth &&
              markerY > obstacleOffset.top &&
              markerY < obstacleOffset.top + obstacleHeight
            ) {
              // Collision detected
              obstacle.remove();
              obstacleHit = true; // Set flag to true

              const hitAudio = new Audio("./assets/audio/hit.mp3");
              hitAudio.volume = hitVolume;
              hitAudio.play();

              // Add explosion animation
              const explosion = $('<div class="explosion"></div>');
              explosion.css({
                left: obstacleOffset.left - 30 + "px", // Adjusted left position for centering
                top: obstacleOffset.top - 30 + "px", // Adjusted top position for centering
                width: obstacleWidth + 60 + "px",
                height: obstacleHeight + 60 + "px",
                position: "absolute",
              });
              
              $(".playAreaContainer").append(explosion);

              // Play explosion Lottie animation
              lottie.loadAnimation({
                container: explosion[0],
                renderer: "svg",
                loop: false,
                autoplay: true,
                path: "./assets/explosion.json", // Path to explosion animation JSON
              });

              // Remove explosion after animation completes
              setTimeout(function () {
                explosion.remove();
              }, 1000);

              return false; // Exit the each loop
            }
          });

          if (obstacleHit) {
            score++;
            updateScoreDisplay();
          } else {
            // No obstacle hit, decrease lives and update display
            livesCounter--;
            updateLivesDisplay();
            if (livesCounter <= 0) {
              if (score > highestScore) {
                highestScore = score.toFixed(1); // Update highest score
                localStorage.setItem("highestScore", highestScore); // Save highest score to local storage
                $(".highestScore").text("Highest Score: " + highestScore); // Update highest score display
              }
              console.log("Game Over");

              setTimeout(function () {
                $(".gameOverDiv").css("display", "flex");
              }, 500);

              $(".yourScore").text("Your Score: " + score.toFixed(0));
            }
          }
        },
      }
    );
  }

  function updateLivesDisplay() {
    if (livesCounter >= 0) {
      livesDisplay.text(""); // Clear existing content
      const hearts = "🌕".repeat(livesCounter); // Create heart emojis based on livesCounter
      livesDisplay.text(hearts); // Update the div content with heart emojis
    }
  }

  function updateScoreDisplay() {
    scoreDisplay.text("Score: " + score);
  }

  // Detect spacebar press to fire
  $(document).keydown(function (e) {
    if (e.key === " ") {
      fire();
    }
  });

  function generateObstacle() {
    const beeAudio = new Audio("./assets/audio/bee.mp3");
    beeAudio.volume = beeVolume; // Adjust volume as needed
    beeAudio.play();

    const maxObstacles = 20; // Maximum number of obstacles allowed
    const obstacleContainer = $(".shootablePlayAreaContainer");
    const currentObstacles =
      obstacleContainer.find(".obstacleContainer").length;

    if (currentObstacles < maxObstacles) {
      const obstacle = $(`
            <div class="obstacleContainer">
                <div class="obstacleLottieDiv"></div>
            </div>
        `);

      obstacleContainer.append(obstacle);

      lottie.loadAnimation({
        container: obstacle.find(".obstacleLottieDiv")[0], // the dom element
        renderer: "svg",
        loop: true,
        autoplay: true,
        path: "./assets/bee.json", // the path to the animation json
      });

      // Randomly position the obstacle within the container
      const containerWidth = obstacleContainer.width();
      const containerHeight = obstacleContainer.height();
      const obstacleWidth = obstacle.width();
      const obstacleHeight = obstacle.height();

      const randomLeft = Math.random() * (containerWidth - obstacleWidth);
      const randomTop = Math.random() * (containerHeight - obstacleHeight);
      const randomObstacleSize = Math.floor(Math.random() * (50 - 20 + 1)) + 20;

      obstacle.css({
        left: `${randomLeft}px`,
        top: `${randomTop}px`,
        height: `${randomObstacleSize}px`,
        width: `${randomObstacleSize}px`,
      });

      // Randomly move the obstacle within the container
      const chaosFactor = 1; // Adjust this to control randomness (higher values for more chaotic movement)
      setInterval(() => {
        const randomMoveX = Math.random() * chaosFactor * 2 - chaosFactor; // Random X-axis movement
        const randomMoveY = Math.random() * chaosFactor * 2 - chaosFactor; // Random Y-axis movement

        const obstaclePosition = obstacle.position();
        const newLeft = obstaclePosition.left + randomMoveX;
        const newTop = obstaclePosition.top + randomMoveY;

        // Check if the new position is within the container bounds
        if (
          newLeft >= 0 &&
          newLeft + obstacleWidth <= containerWidth &&
          newTop >= 0 &&
          newTop + obstacleHeight <= containerHeight
        ) {
          obstacle.css({
            left: `${newLeft}px`,
            top: `${newTop}px`,
          });
        }
      }, 30); // Adjust the interval for smoother or faster movement
    }
  }
  setInterval(generateObstacle, 2000);
});

<?php
  session_start();
  if(isset($_SESSION['name']) && $_SESSION['role_id']!="1")
    header("Location: ../index.php");
?> 

<!DOCTYPE html>
<html>
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Log in</title>
    <link href="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/css/bootstrap.min.css" rel="stylesheet"
            integrity="sha384-QWTKZyjpPEjISv5WaRU9OFeRpok6YctnYmDr5pNlyT2bRjXh0JMhjY6hW+ALEwIH"
            crossorigin="anonymous"/>
    <link rel="stylesheet" href="assets/myCss/background-image.css">
</head>
<body>


<div class="container min-vh-100 d-flex align-items-center justify-content-center">
  <div class="card bg-dark text-white shadow p-4 w-50 position-relative" id="cont">

    <!-- LOGIN FORMA -->
    <form class="mx-auto w-100" action="models/admin-login-processing.php" method="post" id="adminLogIn">
      <div class="mb-3">
        <label for="username" class="form-label">Username</label>
        <input type="text" name="txtUsrname" class="form-control fst-italic" id="txtUsrname" placeholder="Enter your username">
      </div>
      <div class="mb-3">
        <label for="password" class="form-label">Password</label>
        <input type="password" name="txtPass" class="form-control fst-italic" id="txtPass" placeholder="Enter your password">
      </div>
      <div class="d-flex justify-content-center my-2">
        <a class="link-offset-2 link-light fst-italic" href="#" id="forgotLink">Forgot password?</a>
      </div>
      <div class="d-grid d-flex justify-content-center py-3">
        <input type="submit" value="Login" class="btn submitButton fw-bold" name="btnLogin" id="btnLogin">
      </div>
    </form>

    <!-- FORGOT PASSWORD FORMA (skrivena u startu) -->
    <form class="mx-auto w-100 d-none mt-5" id="forgotForm" action="models/reset-password-processing.php" method="post">
        <div class="mb-3">
          <label for="emailForgot" class="form-label">Enter your email</label>
          <input type="email" name="emailForgot" class="form-control fst-italic" id="emailForgot" placeholder="Enter your email">
        </div>
        <div class="d-grid d-flex justify-content-center py-3">
          <input type="button" value="Send reset link" class="btn submitButton fw-bold" id="sendResetLink">
        </div>

        <div class="my-3 d-flex justify-content-center fst-italic fw-bold text-white" id="emailErrors">
        </div>

        <!-- Strelica u gornjem levom uglu kartice -->
        <div class="position-absolute start-0 mt-1" id="backArrow">
          <i class="fa-solid fa-arrow-left fa-2xl"></i>
        </div>
    </form>

     <!-- OTP VERIFICATION FORM -->
    <form class="mx-auto w-100 d-none mt-5" id="verifyForm">
      <label for="otpInputs" class="form-label">Enter your verification code</label>
      <div id="otpInputs" class="d-flex justify-content-between mb-3"></div>
      <div class="d-grid d-flex justify-content-center py-3">
        <input type="button" value="Confirm" class="btn submitButton fw-bold" id="confirmOtpCode">
      </div>

      <!-- Strelica -->
      <div class="position-absolute start-0 mt-1" id="backArrowCode">
          <i class="fa-solid fa-arrow-left fa-2xl"></i>
      </div>

      <!--Ovde div za greske-->
      <div class="my-3 d-flex justify-content-center fst-italic fw-bold text-white" id="tokenErrors"></div>
    </form>

    
    
    
      <!-- ERROR BLOK ostaje gde jeste -->
    <div class="text-center text-white fw-bold" id="errorBlock">
      <?php if(isset($_SESSION['errors'])):?>  
          <ul class="list-unstyled fst-italic">
            <?php foreach($_SESSION['errors'] as $err):?>
              <li><?=$err?></li>
            <?php endforeach;?>
          </ul>
      <?php session_unset();endif;?>
    </div>
  </div>
</div>






<script src="https://cdn.jsdelivr.net/npm/bootstrap@5.3.3/dist/js/bootstrap.bundle.min.js"
        integrity="sha384-YvpcrYf0tY3lHB60NNkmXc5s9fDVZLESaAA55NDzOxhy9GkcIdslK1eN7N6jIeHz"
        crossorigin="anonymous"></script>
<script src="https://code.jquery.com/jquery-3.7.1.min.js" integrity="sha256-/JqT3SQfawRcv/BIHPThkBvs0OEvtFFmqPF/lYI/Cxo=" crossorigin="anonymous"></script>
<script src="https://kit.fontawesome.com/15f9d8d9b7.js" crossorigin="anonymous"></script>
<script src="assets/js/adminPanel.js"></script>
</body>
</html>

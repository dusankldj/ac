<?php
  $name=$_SESSION['name']??null;

  //ne znam da li mi icemu sluzi ovo $name
?>

<!--Expand menu 1-->
<div class="mt-5 mx-auto d-flex justify-content-center collapseMenu">
  <div class="w-100 bg-light border rounded shadow-sm">

    <!-- Dugme koje ekspandira meni -->
    <button 
      class="btn w-100 text-start d-flex justify-content-between align-items-center p-3" 
      type="button" 
      data-bs-toggle="collapse" 
      data-bs-target="#expandContent1" 
      aria-expanded="false" 
      aria-controls="expandContent1"
    >
      <span class="fw-bold" id="expandAdminsData1"></span>
      <i class="fa fa-plus toggleIcon"></i>
    </button>

    <!-- Div koji se pojavljuje ispod -->
    <div class="collapse collapseMenuAdminsData" id="expandContent1">
      <div class="p-3 border-top">

        <section class="border-top border-bottom border-secondary shadow-lg sectionBlockAccSettings my-3 py-4 bg-white">
          <div class="container">
            <form class="mx-auto col-9 col-sm-6" action="models/change-admin-password.php" method="post" id="changeAdminPassForm">
                <!--Dinamicki ispis iz json fajla -->
            </form>
            <div id="errorsAdminChangePass" class="w-100 mt-3 p-2 text-center fst-italic fw-bold d-none">
              <!--Dinamicki ispis poruke -->
            </div>
          </div>
        </section>

      </div>
    </div>
  </div>
</div>

<!--Expand menu 2-->
<div class="mb-5 mx-auto d-flex justify-content-center collapseMenu">
  <div class="w-100 bg-light border rounded shadow-sm">

    <!-- Dugme koje ekspandira meni -->
    <button 
      class="btn w-100 text-start d-flex justify-content-between align-items-center p-3" 
      type="button" 
      data-bs-toggle="collapse" 
      data-bs-target="#expandContent2" 
      aria-expanded="false" 
      aria-controls="expandContent2"
      <?php if(isset($_SESSION['email_temp'])) echo 'disabled';?>
    >
      <span class="fw-bold" id="expandAdminsData2"></span>
      <i class="fa fa-plus toggleIcon"></i>
    </button>

    <!-- Div koji se pojavljuje ispod -->
    <div class="collapse collapseMenuAdminsData" id="expandContent2">
      <div class="p-3 border-top">

        <section class="border-top border-bottom border-secondary shadow-lg sectionBlockAccSettings my-3 py-4 bg-white">
          <div class="container">
            <form class="w-75 mx-auto" action="models/update-admin-data.php" method="post" id="updateAdminsData">
            <!--Dinamicki ispisana forma-->
            </form>

            <div id="updateAdminsDataErrors" class="w-100 mt-3 p-2 text-center fst-italic fw-bold d-none">
              <!-- Dinamički ispis poruke -->
            </div>
          </div>
        </section>

      </div>
    </div>

  </div>
</div>

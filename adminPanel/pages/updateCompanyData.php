<?php

?>

<!-- Expand meni za izmenu podataka firme-->
<div class="mt-5 mx-auto d-flex justify-content-center collapseMenu">
  <div class="w-100 bg-light border rounded shadow-sm">

    <!-- Dugme koje ekspandira meni -->
    <button 
      class="btn w-100 text-start d-flex justify-content-between align-items-center p-3" 
      type="button" 
      data-bs-toggle="collapse" 
      data-bs-target="#expandCompanyContent1" 
      aria-expanded="false" 
      aria-controls="expandContent1"
    >
      <span class="fw-bold" id="expandCompanyData1"></span>
      <i class="fa fa-plus toggleIcon"></i>
    </button>

    <!-- Div koji se pojavljuje ispod -->
    <div class="collapse collapseMenuAdminsData" id="expandCompanyContent1">
      <div class="p-3 border-top">

        <section class="border-top border-bottom border-secondary shadow-lg sectionBlockAccSettings my-3 py-4 bg-white">
          <div class="container">
              <form class="w-100 w-md-50 pt-4 mx-auto" method="post" action="" id="companyData">
                <!-- Dinamicki ispisano js-om -->
              </form>
        </section>

      </div>
    </div>

  </div>
</div>

<!-- Expand meni za izmenu radnog vremena firme -->
 <div class="mb-5 mx-auto d-flex justify-content-center collapseMenu">
  <div class="w-100 bg-light border rounded shadow-sm">

    <!-- Dugme koje ekspandira meni -->
    <button 
      class="btn w-100 text-start d-flex justify-content-between align-items-center p-3" 
      type="button" 
      data-bs-toggle="collapse" 
      data-bs-target="#expandCompanyContent2" 
      aria-expanded="false" 
      aria-controls="expandContent2"
    >
      <span class="fw-bold" id="expandCompanyData2"></span>
      <i class="fa fa-plus toggleIcon"></i>
    </button>

    <!-- Div koji se pojavljuje ispod -->
    <div class="collapse collapseMenuAdminsData" id="expandCompanyContent2">
      <div class="p-3 border-top">

        <section class="border-top border-bottom border-secondary shadow-lg sectionBlockAccSettings my-3 py-4 bg-white">
          <div class="container">
              <form class="w-100 w-md-50 pt-4 mx-auto" method="post" action="" id="editCompanyWorkingHour">
                <!-- Dinamicki ispisano js-om -->
              </form>
        </section>

      </div>
    </div>

  </div>
</div>


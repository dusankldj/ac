<?php

?>

<section class="cointainer my-5 d-flex justify-content-center">
    <div class="table-responsive w-75 my-3 sectionBlock">
    <table class="table table-bordered table-hover text-center align-middle" id="tableServiceCategories">
      <!-- Dinamicki ispisano js-om -->
    </table>
  </div>
</section>

<section class="cointainer my-5 d-flex justify-content-center">
    <div class="table-responsive w-75 my-3 sectionBlock">
    <table class="table table-bordered table-hover text-center align-middle" id="tableServices">
      <!-- Dinamicki ispisano js-om -->
    </table>
  </div>
</section>

<!-- Modal za kategoriju -->
<div class="modal fade" id="confirmModalCategory" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">

      <div class="modal-body text-center">
        <p id="editCategoryQuestion" class="fs-5 fw-semibold mb-4 d-none"></p>
        <p id="deleteCategoryQuestion" class="fs-5 fw-semibold mb-4 d-none"></p>
        <input type="hidden" id="selectedIdCategory">
        <button type="button" class="btn btn-danger text-white mx-2 cancelModal" data-bs-dismiss="modal" id="cancelCategory"></button>
        <button type="button" class="btn blueBackground text-white mx-2" id="confirmCategory"></button>
      </div>

    </div>
  </div>
</div>


<!-- Modal za usluge -->
<div class="modal fade" id="confirmModalServices" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">

      <div class="modal-body text-center">
        <p id="editServiceQuestion" class="fs-5 fw-semibold mb-4 d-none"></p>
        <p id="deleteServiceQuestion" class="fs-5 fw-semibold mb-4 d-none"></p>
        <input type="hidden" id="selectedIdService">
        <button type="button" class="btn btn-danger text-white mx-2 cancelModal" data-bs-dismiss="modal" id="cancelService"></button>
        <button type="button" class="btn blueBackground text-white mx-2" id="confirmService"></button>
      </div>

    </div>
  </div>
</div>



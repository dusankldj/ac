<?php

?>

<section class="cointainer my-5 d-flex justify-content-center">
    <div class="table-responsive w-75 my-3 sectionBlock">
    <table class="table table-bordered table-hover text-center align-middle" id="tableFAQ">
      <!-- Dinamicki ispisano js-om -->
    </table>
  </div>
</section>

<!-- Modal za faq -->
<div class="modal fade" id="confirmModalFAQ" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">

      <div class="modal-body text-center">
        <p id="editFAQQuestion" class="fs-5 fw-semibold mb-4 d-none"></p>
        <p id="deleteFAQQuestion" class="fs-5 fw-semibold mb-4 d-none"></p>
        <input type="hidden" id="selectedIdFAQ">
        <button type="button" class="btn btn-danger text-white mx-2 cancelModal" data-bs-dismiss="modal" id="cancelFAQ"></button>
        <button type="button" class="btn blueBackground text-white mx-2" id="confirmFAQ"></button>
      </div>

    </div>
  </div>
</div>
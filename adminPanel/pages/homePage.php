<?php
    
?>



<section class="container-fluid my-5" id="invoicesHomePage">
    <!-- Dinamicki ispisano js-om -->
</section>

<!-- Modal za dodavanje nove fakture/brisanje -->
<div class="modal fade" id="modalInvoices" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">

      <!-- Header sa X ikoncom -->
      <div class="modal-header border-0 p-2">
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>

      <!-- Body -->
      <div class="modal-body text-center">
        <p id="modalInvoicesQuestion"></p>
        <p id="modalDeleteInvoiceTitle"></p>
        <button type="button" class="btn btn-danger text-white mx-2 d-none" id="deleteInvoiceButton"></button>
        <button type="button" class="btn blueBackground text-white mx-2 d-none cancelModal" id="cancelInvoiceButton"></button>
        <button type="button" class="btn blueBackground text-white mx-2" id="personButtonModal"></button>
        <button type="button" class="btn btn-success text-white mx-2" id="companyButtonModal"></button>
      </div>

    </div>
  </div>
</div>

<!-- Modal za detalje fakture -->
<div class="modal fade" id="modalInvoiceInfo" tabindex="-1" aria-hidden="true">
  <div class="modal-dialog modal-dialog-centered">
    <div class="modal-content">

      <!-- Header sa X ikoncom -->
      <div class="modal-header border-0 p-2">
        <button type="button" class="btn-close" data-bs-dismiss="modal" aria-label="Close"></button>
      </div>

      <!-- Body -->
      <div class="modal-body text-center">
        <div class="">
          <p id="invoiceModalInfoNumber"></p>
          <p id="invoiceModalInfoCreateDate"></p>
        </div>

        <hr>

        <div class="" id="modalInfoItems">

        </div>
      </div>

    </div>
  </div>
</div>
import { Component } from '@angular/core';
import { PrivilegeService } from '../services/api/privilege/privilege.service';
import { UserAuthService } from '../services/api/user/user-auth.service';
import { FormBuilder } from '@angular/forms';
import { NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { CustomerService } from '../../customer.service';
import { CustomerRepresentation } from '../services/api/module/customer-representation';
import swal from 'sweetalert';
import { ListPage } from '../../list-page';

@Component({
  selector: 'app-customer',
  templateUrl: './customer.component.html',
  styleUrls: ['./customer.component.scss']
})
export class CustomerComponent {
    deleteValue:string;
    editValue:string;
    insertValue:string;
    selectValue:string;

      updateBtn:boolean=false;
    
      index:any;
      type:string;
      roleName:any;
      allAccess:any;
      moduleId:string;
      customers: Array<any> = [];
      isEditCustomer: boolean = false; 
      roleNameForPrivilege: Array<any> = [];
      customerObj:CustomerRepresentation = {};
      pager = new ListPage();
      modalRef: any;
        constructor(
        private customerService: CustomerService,
        private privilegeService: PrivilegeService,
        private userAuthService: UserAuthService,
        private modalService: NgbModal,
        public fb: FormBuilder
      ) {}
        ngOnInit(): void {
    this.isEditCustomer = false;
    this.GetAllCustomer();
    this.getprivilegeforComponent();
    

}

getprivilegeforComponent(): void {
  this.roleNameForPrivilege = this.userAuthService.getRoles();

  if (this.roleNameForPrivilege != null) {
    for (let i = 0; i < this.roleNameForPrivilege.length; i++) {
      this.roleName = this.roleNameForPrivilege[i].roleName;
    }
  }

  this.moduleId = "2";
  this.privilegeService.GetAllPrivilegeForComponent(this.roleName, this.moduleId).subscribe(allData => {
    // Safely check if dataList exists and has items
    const privilegeItem = allData?.data?.dataList?.[0];

    if (privilegeItem) {
      this.allAccess = privilegeItem;
      this.deleteValue = privilegeItem.del;
      this.editValue = privilegeItem.upd;
      this.insertValue = privilegeItem.ins;
      this.selectValue = privilegeItem.sel;

      this.buttonDisable(this.deleteValue, this.editValue, this.insertValue, this.selectValue);
    }
  });
}

buttonDisable(deleteValue:string,editValue:string,insertValue:string,selectValue:string){
console.log(editValue);

    if(editValue=="0"){
      this.updateBtn=true;
    }else{
      this.updateBtn=false;
    }

}

SaveCustomer():void{
  this.type = this.isEditCustomer==false?'Add':'Update';
    if(this.type=='Add'){
      swal({
        title: "Are you sure?",
        text: "That you want to Add this details?",
        icon: "warning",
        dangerMode: true,
      })
      .then(willDelete => {
        if (willDelete) {
          this.customerService.createCustomer(this.customerObj,this.type)
          .subscribe({
            next:(result):void=>{
              this.closeForm();
              this.GetAllCustomer();  
            }
          });
          swal("Sucessfull!", "Customer has been Addedd!", "success");
        }
       
      });
    }else{
      console.log(this.customerObj);
      
      this.customerService.createCustomer(this.customerObj,this.type)
          .subscribe({
            next:(result):void=>{
              this.closeForm();
              this.GetAllCustomer();  
            }
          });
      swal("Sucessfull!", "Customer has been updated!", "success");

  
    }
}

GetCustomerById(ID:any){
  this.customerService.GetCustomerById(ID).subscribe(allData=>{ 
    this.customerObj = allData.data.dataList[0];
    this.isEditCustomer = true;
  })
}

openCreate(content: any): void {
  this.isEditCustomer = false;
  this.customerObj = {};
  this.modalRef = this.modalService.open(content, { size: 'lg', backdrop: 'static', scrollable: true });
}

openEdit(ID: any, content: any): void {
  this.customerService.GetCustomerById(ID).subscribe(allData => {
    this.customerObj = allData.data.dataList[0];
    this.isEditCustomer = true;
    this.modalRef = this.modalService.open(content, { size: 'lg', backdrop: 'static', scrollable: true });
  });
}

closeForm(): void {
  if (this.modalRef) {
    this.modalRef.close();
    this.modalRef = null;
  }
}

DeleteById(ID:any){
  swal({
    title: "Are you sure",
    text: "That you want to Delete this Customer?",
    icon: "warning",
    dangerMode: true,
  })
  .then(willDelete => {
    if (willDelete) {
      swal("Deleted!", "Customer has been deleted!", "success");
      this.customerService.DeleteCustomerById(ID).subscribe(allData=>{
        this.GetAllCustomer();
      })
    }
  });
}

GetAllCustomer(){
  this.customerService.GetAllCustomers().subscribe(allData=>{
    this.customers = allData.data.dataList; 
    this.customers.forEach(customer => {
  console.log('Customer status:', customer.status);
});
    
    console.log('dataobj ',this.customers)
  });
 
}

}





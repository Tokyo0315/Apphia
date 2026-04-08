import { Component, OnInit } from '@angular/core';
import { MatDialogModule, MatDialogRef } from '@angular/material/dialog';
import { MatButtonModule } from '@angular/material/button';
import { IdleService } from '../../services/idle.service';

@Component({
  selector: 'app-idle-timeout-modal',
  imports: [MatDialogModule, MatButtonModule],
  templateUrl: './idle-timeout-modal.component.html',
  styleUrl: './idle-timeout-modal.component.css'
})
export class IdleTimeoutModalComponent implements OnInit {
  protected counter = 30;
  private interval!: number;

  constructor(private dialogRef: MatDialogRef<IdleTimeoutModalComponent>, private idleService: IdleService){}
  
  ngOnInit(): void {
    this.interval = window.setInterval(() => {

      if(this.counter <= 0){
        localStorage.removeItem("shared")
        window.location.reload();
      }
      else{
        this.counter--;
      }
    }, 1000);
  }

  cancel(){
    clearInterval(this.interval)
    this.idleService.stop = false
    this.dialogRef.close()
  }
}

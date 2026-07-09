const fs=require("fs");
const T="D:/driver/drivers_hdf_core-master/.understand-anything/tmp";
const I="D:/driver/drivers_hdf_core-master/.understand-anything/intermediate";
const disp=JSON.parse(fs.readFileSync(T+"/dispatch-group-4.json","utf8"));

// Helper: get file summary and tags by path pattern matching
function info(fp,fn,fl,cat){
  let s="",t=[];
  // Detect chip suffix
  let chip="";
  if(fl.includes("_asr"))chip="asr"; else if(fl.includes("_bes"))chip="bes";
  else if(fl.includes("_gr5xx"))chip="gr5xx"; else if(fl.includes("_stm32f4xx"))chip="stm32f4xx";
  else if(fl.includes("_wm"))chip="wm"; else if(fl.includes("mipi_drm_imx8mm"))chip="imx8mm";
  const cn={asr:"ASR",bes:"BES",gr5xx:"GR5xx",stm32f4xx:"STM32F4xx",wm:"WM",imx8mm:"i.MX8MM"};

  // Use regex-based path matching
  const p=fp;
  if(p.includes("osal/include")){
    if(fl.includes("io_adapter")){s="定义字符设备IO适配器的接口类型和操作结构体。";t=["接口定义","字符设备","io适配"];}
    else if(fl.includes("math")){s="声明数学运算辅助宏和内联函数。";t=["接口定义","数学工具","宏定义"];}
    else if(fl.includes("uaccess")){s="声明用户态与内核态数据拷贝接口。";t=["接口定义","用户访问","内核通信"];}
    else{s="操作系统抽象层接口定义头文件。";t=["接口定义","操作系统抽象"];}
  }
  else if(p.includes("osal/src")){
    if(fl.includes("osal_cdev")){s="实现字符设备（cdev）的注册、注销和文件操作分发。";t=["字符设备","驱动注册","文件操作"];}
    else if(fl.includes("osal_file")){s="实现文件打开、读写、关闭和定位操作。";t=["文件操作","操作系统抽象"];}
    else if(fl.includes("osal_firmware")){s="实现固件请求、读取、定位和释放操作。";t=["固件管理","文件操作"];}
    else if(fl.includes("osal_irq")){s="实现中断注册、注销、启用和禁用。";t=["中断管理","irq"];}
    else if(fl.includes("osal_mem")&&!fl.includes("mutex")){s="实现内存释放操作。";t=["内存管理"];}
    else if(fl.includes("osal_mutex")){s="实现互斥锁的初始化、加锁、解锁和销毁。";t=["互斥锁","同步原语"];}
    else if(fl.includes("osal_sem")&&!fl.includes("spin")){s="实现信号量的初始化、等待、发送和销毁。";t=["信号量","同步原语"];}
    else if(fl.includes("osal_spinlock")){s="实现自旋锁的完整操作集及中断安全变体。";t=["自旋锁","同步原语","中断安全"];}
    else if(fl.includes("osal_thread")){s="实现线程创建、启动、挂起、恢复、销毁和CPU绑定。";t=["线程管理","任务调度"];}
    else if(fl.includes("osal_time")){s="实现时间获取、时间差计算及各类延时。";t=["时间管理","延时"];}
    else if(fl.includes("osal_timer")){s="实现定时器创建、启动和删除。";t=["定时器"];}
    else if(fl.includes("osal_workqueue")){s="实现工作队列的初始化、提交、取消和销毁。";t=["工作队列","任务调度"];}
    else{s="操作系统抽象层实现文件。";t=["操作系统抽象"];}
    t.push("liteos");
  }
  // ... (more patterns will be added in subsequent parts)
  return {s,t:t.slice(0,5)};
}

function cx(r){const n=r.nonEmptyLines||0;const m=r.metrics||{};if(n>200||(m.functionCount||0)>10)return"complex";if(n>50||(m.functionCount||0)>3)return"moderate";return"simple";}

console.log("script framework loaded");
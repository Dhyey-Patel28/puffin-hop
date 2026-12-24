// Moves the puffin through one step of a hop. u holds the player's input.
function airStep(s,u,dt){
 const step=319*dt/s.T,dx=u.pointer===null?u.x*step:clamp(u.pointer-s.x,-step,step);
 s.vx=dx/dt;s.x+=dx;
 s.vy=(s.span+u.y*(u.y<0?s.span+211:206))/s.T;
 s.y+=s.vy*dt;
 if(Math.abs(s.x)>163){s.x=clamp(s.x,-163,163);s.vx=0}
 if(s.y< -84){s.y=-84;s.vy=0}
 s.z+=s.vz*dt-.5*s.g*dt*dt;
 s.vz-=s.g*dt;s.elapsed+=dt;s.time+=dt
}

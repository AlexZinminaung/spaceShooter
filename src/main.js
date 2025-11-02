import './style.css'
import Phaser from 'phaser'



class StartScene extends Phaser.Scene {
  constructor() {
    super({key: 'StartScene'})
    
  }

  preload() {
    this.load.image('bg', '/images/BlueNebula8.png')

  }

  create() {
    this.add.image(0,0, 'bg').setOrigin(0,0)
    this.scoreText = this.add.text(gameConfig.width / 2 - 100 , gameConfig.height / 2 - 50, `Play Game`, {fontFamily: 'Arial', fontSize: '40px'})
    this.scoreText.setDepth(1)
    this.scoreText.setInteractive({useHandCursor: true})
    this.scoreText.on('pointerdown', () => {
      this.scene.stop('StartScene')
      this.scene.start('MainScene')

    })

  }

  update() {

  }

}


class MainScene extends Phaser.Scene {
  constructor() {
    super({key : 'MainScene'})
    this.playerState = {canShoot: true, score: 0, lives: 3, active: true, powerArray: []}
  }

  preload() {
    this.load.image('bg', '/images/BlueNebula8.png')
    this.load.image('player', '/images/destroyer.png')
    this.load.image('bullet', '/images/laserBullet.png')
    this.load.image('asteroid', '/images/asteroid.png')
    this.load.image('edge', '/images/edge.png')
    this.load.spritesheet('explosion', '/images/explosionframes.png', {
      frameWidth: 128,
      frameHeight: 128,
    })


    // loading audio
    this.load.audio('explode-sound', '/audios/explosion.wav')
    this.load.audio('fire-sound', '/audios/laser1.wav')
    this.load.audio('level1-sound', '/audios/level1.ogg')
    
  }


  create() {
    // background
    this.add.image(0,0, 'bg').setOrigin(0,0)

    // add theme sound
    this.sound.play('level1-sound', { loop: true });

    
    //player
    this.player = this.physics.add.sprite(config.width / 2, config.height - 200, 'player').setScale(0.2).setAngle(-90)
    this.player.body.setAllowGravity(false)
    this.player.setCollideWorldBounds(true)

    // bullets
    this.bulletGroup = this.physics.add.group()
    
    // asteroids
    this.asteroidGroup = this.physics.add.group()

    // add edge
    this.edge = this.physics.add.sprite(config.width / 2, config.height - 10, 'edge').setScale(1.6)
    this.edge.body.setAllowGravity(false)
    this.edge.setImmovable(true)

    // add text for score 
    this.scoreText = this.add.text(50 ,10, `Score : ${this.playerState.score}`, {fontFamily: 'Georgia'})
    this.scoreText.setDepth(1)

    // add text for life
    this.liveText = this.add.text(gameConfig.width - 100 ,10, `lives : ${this.playerState.lives}`, {fontFamily: 'Georgia'})
    this.liveText.setDepth(1)
    
    // create exploison 
    this.anims.create({
      key: 'explode', 
      frames: this.anims.generateFrameNames('explosion', {start: 0, end: 18}),
      frameRate: 16,
      repeat: 0
                   })
                    


    // controller 
    this.controller = this.input.keyboard.addKeys({
      up: "W",
      down: "S",
      left: "A",
      right: "D",
      shoot: "SPACE"
    })

    // timer for creating asteroids
    this.asteroidTimer = this.time.addEvent({
      delay: 500,
      callback: this.createAsteroid,
      callbackScope: this,
      loop: true
    })


    // add collision for bullet and asteroid
    this.physics.add.collider(this.bulletGroup, this.asteroidGroup, (bullet, asteroid) => {
        this.sound.play('explode-sound')
        bullet.destroy()
        asteroid.destroy()
        this.playerState.score += 1
        this.scoreText.setText(`Score : ${this.playerState.score}`)

        // add explsion
        const explosion = this.add.sprite(asteroid.x, asteroid.y, 'explosion').setScale(0.5)

        // play animation
        explosion.play('explode')

        explosion.on('animationcomplete', () => {
            explosion.destroy();
        });

    })

    // add collision for edge and space
    this.physics.add.collider(this.player, this.edge, () => {
    })

    // add collision for edge and asteroid
    this.physics.add.collider(this.edge, this.asteroidGroup, (edge, asteroid) => {
      // play sound 
      this.sound.play('explode-sound')

      asteroid.destroy() 
      const explosion = this.add.sprite(asteroid.x, asteroid.y, 'explosion')
      explosion.play('explode', true)
   
      // remove animation
      explosion.on('animationcomplete', () => {
        explosion.destroy();
      });

      // subtract 1 life
      if (this.playerState.lives > 0)
      {
        this.playerState.lives -= 1
    
      }
      // end game if lives is less than 0
      else {
        this.gameOverAndRestart()
      }

      this.liveText.setText(`lives: ${this.playerState.lives}`)
    })

    // add collision for asteroid and player
    this.physics.add.collider(this.player, this.asteroidGroup, (player, asteroid) => {

      // play sound 
      this.sound.play('explode-sound')

      player.setVisible(false)
      this.physics.pause()
      this.playerState.active = false
      asteroid.destroy()
      this.asteroidTimer.paused = true
      const explosion = this.add.sprite(player.x, player.y, 'explosion').setScale(1.5)

      // play animation
      explosion.play('explode')

      explosion.on('animationcomplete', () => {
          explosion.destroy();
          this.gameOverAndRestart()
      });

    })


  }

  update() {
    this.player.setVelocity(0)
    
    // if Input click interect and move space ship
    if (this.playerState.active)
    {

      if (this.controller.up.isDown)
        {
          this.player.setVelocityY(-300)
        }
    
        if (this.controller.down.isDown)
        {
          this.player.setVelocityY(300)
        }
    
    
        if (this.controller.left.isDown)
        {
          this.player.setVelocityX(-300)
        }
    
        if (this.controller.right.isDown)
        {
          this.player.setVelocityX(300)
        }
    
        if (this.controller.shoot.isDown)
        {
          if (this.playerState.canShoot)
          {
            this.shoot()
            this.playerState.canShoot = false
            setTimeout(() => {
              this.playerState.canShoot = true
            }, 400)
          }
    
        }    

    }
   
    // kill if bullets go off screen
    this.bulletGroup.getChildren().forEach(bullet => {
      if (bullet.y < -20)
      {
        bullet.destroy()
      }
    })

    // kill asteroids if go off screen
    this.asteroidGroup.getChildren().forEach(asteroid => {
      if (asteroid.y > 700)
      {
        asteroid.destroy()
      }
    })

  }

  shoot() {
    this.sound.play('fire-sound')
    this.bulletGroup.create(this.player.x, this.player.y - 50, 'bullet')
    this.bulletGroup.getChildren().forEach(bullet => {
      bullet.setScale(0.5)
      bullet.body.setAllowGravity(false)
      bullet.setVelocityY(-500)
    })
  }

  createAsteroid() {
    const randomPositionX = Math.random() * ((gameConfig.width - 50) - 20) + 20
    this.asteroidGroup.create(randomPositionX, 0, 'asteroid')
    this.asteroidGroup.getChildren().forEach(asteroid => {
      asteroid.setScale(0.2)
      asteroid.setAngularVelocity(90)
    })


  }

  gameOverAndRestart() {

    this.physics.pause()
    this.asteroidTimer.paused = true
    this.playerState.active = false
    
    // display play again text
    this.playAgain = this.add.text(gameConfig.width / 2 - 90 ,gameConfig.height / 2 - 30, `Play again`, {fontFamily: 'Arial', fontSize: '40px'})
    // set interactive 
    this.playAgain.setInteractive({useHandCursor: true})
    this.playAgain.on('pointerdown', () => {

      // remove round effect 
      this.sound.removeByKey('level1-sound');

      this.scene.restart()
      this.playerState.active = true,
      this.playerState.lives = 3,
      this.playerState.score = 0
      this.anims.remove('explode')
    })
  }


}

const gameConfig = {width: 400, height: 600}

const config = {
  type: Phaser.WEBGL,
  width: gameConfig.width,
  height: gameConfig.height,
  canvas: document.getElementById('gameCanvas'),
  scene: [StartScene, MainScene],

  physics: {

    default: 'arcade',
    arcade: {
      gravity: {y : 300},
      debug: false
    }

  }

}

const game = new Phaser.Game(config)